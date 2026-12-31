// Share the AudioContext with the treasure chest. Unlock in a user gesture,
// including a tap that schedules a later dragon attack or reward dialog.
const GameSound=(()=>{
 let audio,wake,sailing=false,duckMode=false,duckNode,limiterNode;
 const buffers=new Map(),queued=new Set(),clips=new Set();
 const fallbackMix={
  limiter:{knee:.85,ceiling:.98},
  ducking:{gain:.316,questionGain:.0001,attackSec:.03,questionAttackSec:.025,releaseSec:.12},
  queue:{afterWrongMs:850,afterCorrectMs:1150,afterChestAnswerMs:1150,afterCoinMs:750,afterMazeChestMs:500,afterImpactMs:650}
 };
 function mixConfig(){
  return typeof SoundMixConfig!=='undefined'?SoundMixConfig:fallbackMix
 }
 function createCeilingCurve(knee,ceiling,size=2048){
  const curve=new Float32Array(size),headroom=Math.max(.001,ceiling-knee);
  for(let i=0;i<size;i++){
   const x=(i*2)/(size-1)-1,a=Math.abs(x);
   curve[i]=a<=knee?x:Math.sign(x)*(knee+headroom*Math.tanh((a-knee)/headroom))
  }
  return curve
 }
 function queueMs(key){
  return mixConfig().queue?.[key]||0
 }
 function cancelCues(){
  for(const id of queued)clearTimeout(id);
  queued.clear()
 }
 function scheduleCue(delayMs,fn){
  if(typeof fn!=='function')return ()=>{};
  if(!(delayMs>0)){fn();return ()=>{}}
  const id=setTimeout(()=>{queued.delete(id);fn()},delayMs);
  queued.add(id);
  return ()=>{if(queued.delete(id))clearTimeout(id)}
 }
 function duckTarget(mode){
  const {ducking}=mixConfig();
  return mode==='question'?ducking.questionGain:mode?ducking.gain:1
 }
 function ensureBus(ctx){
  if(!ctx)return null;
  if(!duckNode&&typeof ctx.createGain==='function'){
   const {limiter}=mixConfig();
   duckNode=ctx.createGain();
   const initial=duckTarget(duckMode);
   if(duckNode.gain?.setValueAtTime)duckNode.gain.setValueAtTime(initial,ctx.currentTime||0);
   if(typeof ctx.createWaveShaper==='function'){
    limiterNode=ctx.createWaveShaper();
    limiterNode.curve=createCeilingCurve(limiter.knee,limiter.ceiling);
    limiterNode.oversample='2x';
    duckNode.connect(limiterNode);
    limiterNode.connect(ctx.destination);
   }else{
    duckNode.connect(ctx.destination);
   }
  }
  return duckNode||ctx.destination
 }
 function context(){
  try{
   const Engine=globalThis.AudioContext||globalThis.webkitAudioContext;
   if(!Engine)return;
   audio??=new Engine();
   if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().catch(()=>{});
   ensureBus(audio);
   return audio
  }catch{}
 }
 function output(){
  const ctx=context();
  return ensureBus(ctx)||ctx?.destination
 }
 function setDucking(mode){
  const next=mode==='question'?'question':mode?'general':false;
  if(next==='question')cancelCues();
  if(duckMode===next)return;
  duckMode=next;
  if(!audio||!duckNode?.gain)return;
  const {ducking}=mixConfig();
  const now=audio.currentTime||0;
  const target=duckTarget(duckMode);
  const tau=duckMode==='question'?(ducking.questionAttackSec??ducking.attackSec):duckMode?ducking.attackSec:ducking.releaseSec;
  duckNode.gain.cancelScheduledValues?.(now);
  if(duckNode.gain.setTargetAtTime)duckNode.gain.setTargetAtTime(target,now,tau);
  else duckNode.gain.setValueAtTime?.(target,now);
 }
 function preload(name,fresh=false){
  try{
   const ctx=context();
   if(!ctx||(!fresh&&buffers.has(name)))return;
   const samples=SoundArt.render(name);
   const buffer=ctx.createBuffer(1,samples.length,SoundArt.rate);
   buffer.getChannelData(0).set(samples);
   buffers.set(name,buffer)
  }catch{}
 }
 function stopClips(){
  for(const clip of [...clips])clip.stop();
  clips.clear()
 }
 function play(name,delaySec=0,offsetSec=0){
  if(globalThis.document?.hidden)return;
  try{
   const ctx=context();
   if(!ctx)return;
   if(!buffers.has(name)){
    const samples=SoundArt.render(name);
    const buffer=ctx.createBuffer(1,samples.length,SoundArt.rate);
    buffer.getChannelData(0).set(samples);
    buffers.set(name,buffer)
   }
   const buffer=buffers.get(name);
   if(offsetSec>0&&buffer.duration&&offsetSec>=buffer.duration-.05)return;
   const source=ctx.createBufferSource(),gain=ctx.createGain(),now=ctx.currentTime;
   const startAt=delaySec>0?now+delaySec:now;
   source.buffer=buffer;
   source.loop=name==='wake';
   if(source.loop){
    gain.gain.setValueAtTime(0,startAt);
    gain.gain.linearRampToValueAtTime(.68,startAt+.16)
   }else if(offsetSec>0){
    gain.gain.setValueAtTime(0,startAt);
    gain.gain.linearRampToValueAtTime(1,startAt+.04)
   }
   source.connect(gain);gain.connect(ensureBus(ctx));
   let stopped=false;
   const handle={
    source,gain,
    stop(){
     if(stopped)return;
     stopped=true;
     clips.delete(handle);
     try{
      const t=audio?.currentTime||0;
      gain.gain.cancelScheduledValues?.(t);
      gain.gain.setTargetAtTime?.(0,t,.015);
      source.stop(t+.06)
     }catch{}
    }
   };
   source.onended=()=>{stopped=true;clips.delete(handle);source.disconnect();gain.disconnect()};
   if(offsetSec>0)source.start(startAt,offsetSec);
   else if(delaySec>0)source.start(startAt);
   else source.start();
   return handle
  }catch{ /* Keep playing even when the browser has no audio device. */ }
 }
 function playClip(name,offsetSec=0){
  const handle=play(name,0,offsetSec);
  if(handle)clips.add(handle);
  return handle
 }
 function syncWake(){
  if(sailing&&!globalThis.document?.hidden){
   wake??=play('wake');
  }else if(wake){
   const {source,gain}=wake;
   wake=null;
   const now=audio.currentTime;
   gain.gain.cancelScheduledValues(now);
   gain.gain.setTargetAtTime(0,now,.035);
   source.stop(now+.16)
  }
 }
 function sail(moving){sailing=moving;syncWake()}
 if(globalThis.document?.addEventListener){
  for(const event of ['pointerdown','keydown','click']){
   document.addEventListener(event,context,{capture:true,passive:true})
  }
  document.addEventListener('visibilitychange',syncWake)
 }
 let music;
 function stopMusic(){
  cancelCues();
  stopClips();
  if(!music)return;
  const {source,gain}=music;
  music=null;
  gain.gain.setTargetAtTime(0,audio.currentTime,.015);
  source.stop(audio.currentTime+.08)
 }
 function result(name){
  stopMusic();
  music=play(name)
 }
 return {context,output,setDucking,isDucked:()=>!!duckMode,duckMode:()=>duckMode,
  playAt:(name,delaySec)=>play(name,delaySec),playClip,stopClips,preload,
  scheduleCue,cancelCues,queueMs,
  sail,result,stopMusic,flame:()=>play('flame'),slash:()=>play('slash'),coin:()=>play('coin'),explosion:()=>play('explosion'),
  sword:()=>play('sword'),
  mazeKey:()=>play('mazeKey'),mazeBump:()=>play('mazeBump'),mazeDeadEnd:()=>play('mazeDeadEnd'),mazeChest:()=>play('mazeChest'),mazeReset:()=>play('mazeReset'),
  shopPenalty:()=>play('shopPenalty'),
  navalLoad:()=>play('navalLoad'),navalFuse:()=>play('navalFuse'),
  cannonRepair:()=>play('cannonRepair'),spyglassFind:()=>play('spyglassFind'),coinTick:()=>play('coinTick'),
  fishBite:()=>play('fishBite'),fishEscape:()=>play('fishEscape'),diveBoard:()=>play('diveBoard'),
  milestone:()=>play('milestone'),timerTick:()=>play('timerTick'),
  uiTap:()=>play('uiTap'),quizStamp:()=>play('quizStamp'),
  shipBell:()=>play('shipBell'),navyHorn:()=>play('navyHorn'),
  fishEntry:()=>play('fishEntry'),castWhistle:()=>play('castWhistle'),hookSplash:()=>play('hookSplash'),
  answer:(ok,nonQuiz=false)=>play(nonQuiz?(ok?'correct':'buzzer'):(ok?'correctAnswer':'wrongAnswer')),fishCatch:()=>play('fishCatch')}
})();
