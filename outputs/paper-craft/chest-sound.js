// Short synthesized latch, wooden hinge and staggered metallic coin strikes.
// Called from the fifth submit gesture, without using the speech queue.
const ChestSound=(()=>{
 function play(withCoins=true){
  try{
   const audio=GameSound.context();
   if(!audio)return;
   const base=audio.currentTime;
   function tone(offset,hz,end,duration,volume,type='sine'){
    const osc=audio.createOscillator(),env=audio.createGain(),t=base+offset;
    osc.type=type;
    osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(end,t+duration);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(volume,t+.005);
    env.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(env);env.connect(GameSound.output?.()||audio.destination);
    osc.start(t);osc.stop(t+duration+.01)
   }
   tone(0,570,190,.09,.16,'triangle');
   tone(.075,245,90,.18,.24);
   for(let i=0;i<13;i++){
    const f=176+10*i+14*Math.sin(i);
    tone(.14+i*.031,f,f+33,.095,.064,'triangle')
   }
   tone(.59,153,75,.21,.23);
   if(!withCoins)return;
   [1319,1760,1568,2093,1976,2637,2349,3136].forEach((hz,i)=>{
    const time=.64+.113*i+.026*Math.sin(i*7);
    tone(time,hz,hz,.33,.069);
    tone(time,hz*1.48,hz*1.48,.17,.027);
    tone(time+.044,hz*.5,hz*.5,.13,.035)
   })
  }catch{ /* Visual feedback and progression remain available without audio. */ }
 }
 return {play};
})();
