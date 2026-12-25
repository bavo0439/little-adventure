// Share the AudioContext with the treasure chest. Unlock in a user gesture,
// including a tap that schedules a later dragon attack or reward dialog.
const GameSound=(()=>{
 let audio,wake,sailing=false;
 const buffers=new Map();
 function context(){
  try{
   const Engine=globalThis.AudioContext||globalThis.webkitAudioContext;
   if(!Engine)return;
   audio??=new Engine();
   if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().catch(()=>{});
   return audio
  }catch{}
 }
 function play(name){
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
   const source=ctx.createBufferSource(),gain=ctx.createGain(),now=ctx.currentTime;
   source.buffer=buffers.get(name);
   source.loop=name==='wake';
   if(source.loop){
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(.68,now+.16)
   }
   source.connect(gain);gain.connect(ctx.destination);
   source.onended=()=>{source.disconnect();gain.disconnect()};
   source.start();
   return {source,gain}
  }catch{ /* Keep playing even when the browser has no audio device. */ }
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
 return {context,sail,result,stopMusic,flame:()=>play('flame'),slash:()=>play('slash'),coin:()=>play('coin'),explosion:()=>play('explosion'),
  fishEntry:()=>play('fishEntry'),castWhistle:()=>play('castWhistle'),hookSplash:()=>play('hookSplash'),
  answer:ok=>play(ok?'correct':'buzzer'),fishCatch:()=>play('fishCatch')}
})();
