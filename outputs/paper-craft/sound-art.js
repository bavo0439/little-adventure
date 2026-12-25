// Mono PCM generated once per effect. No downloads or speech-queue dependency.
const SoundArt=(()=>{
 const rate=24000, tau=Math.PI*2;
 const noise=()=>2*Math.random()-1;
 const wave=x=>Math.sin(tau*x);
 const bell=(t,f,decay)=>t<0?0:Math.min(1,t*350)*Math.exp(-t*decay)*wave(t*f);
 function pulse(t,at,width){return Math.exp(-(((t-at)/width)**2))}
 // MIDI pitch, starting beat, duration in beats. Soft plucked strings and bass.
 function jingle(win){
  const beat=win ? .18:.34;
  const notes=win
   ?[[60,0,1],[64,1,1],[67,2,1],[72,3,2],[69,5,1],[71,6,1],[72,7,4],[76,7,4],[48,0,3],[53,3,2],[55,5,2],[48,7,4]]
   :[[69,0,1],[67,1,1],[64,2,1.5],[62,3.5,1],[60,4.5,2.5],[45,0,2],[52,2,2.5],[48,4.5,2.5],[55,4.5,2.5]];
  const pcm=new Float32Array(Math.ceil(rate*((win ? 11:7)*beat+.35)));
  for(const [pitch,start,length] of notes){
   const hz=440*2**((pitch-69)/12),offset=Math.round(start*beat*rate);
   for(let i=offset;i<pcm.length;i++){
    const t=(i-offset)/rate,p=t*hz;
    const env=Math.min(1,t*95)*Math.exp(-2.4*t-24*Math.max(0,t-length*beat));
    pcm[i]+=(win ? .115:.085)*env*(wave(p)+.32*wave(2*p)+.16*wave(3*p))
   }
  }
  return pcm
 }
 function render(name){
  if(name==='victory'||name==='defeat')return jingle(name==='victory');
  const duration={wake:5,flame:.97,slash:.37,coin:.72,explosion:.74,
   buzzer:.31,correct:.45,fishCatch:1.75,fishEntry:1.6,castWhistle:2,hookSplash:.68}[name];
  const samples=new Float32Array(Math.round(duration*rate));
  let low=0,mid=0,deep=0,phase=0;
  for(let i=0;i<samples.length;i++){
   const t=i/rate,white=noise();
   low+=.052*(white-low);mid+=.35*(white-mid);deep+=.014*(white-deep);
   let sample;
   switch(name){
    case 'fishEntry':
     sample=(.25*low+.09*mid)*pulse(t,.65,.47)+.09*bell(t,523,6)+.1*bell(t-.19,659,6)+.1*bell(t-.38,880,5);
     break
    case 'castWhistle':
     phase+=(420+840*Math.sin(Math.PI*t/2)-95*t)/rate;
     sample=(.09*wave(phase)+.12*mid+.09*low)*Math.sin(Math.PI*t/2);
     break
    case 'hookSplash':
     sample=.23*bell(t,190+570*t,12)+.18*bell(t-.105,470+420*t,15)
      +(.62*low+.37*mid+.15*white)*pulse(t,.13,.105);
     break
    case 'buzzer':{
     const p=t*178-58*t*t;
     sample=.14*Math.tanh(2.6*wave(p))+.065*wave(p*1.045)+.04*wave(3*p);
     break
    }
    case 'correct':
     sample=.15*bell(t,784,12)+.16*bell(t-.09,1046.5,10);
     break
    case 'fishCatch':{
     const splash=pulse(t,.49,.145);
     sample=splash*(.65*low+.34*mid+.075*white)+.055*pulse(t,.32,.15)*wave(310*t+650*t*t)
      +.15*bell(t-.63,523.25,7)+.15*bell(t-.77,659.25,7)+.15*bell(t-.91,784,7)
      +.17*bell(t-1.05,1046.5,5)+.08*bell(t-1.05,1568,6);
     break
    }
    case 'wake':{
     const swell=.76+.13*wave(.8*t)+.11*wave(1.8*t);
     const splash=pulse(t,.48,.21)+pulse(t,1.74,.33)+pulse(t,2.55,.18)+pulse(t,3.61,.27)+pulse(t,4.51,.21);
     sample=(low-deep)*.65*swell+(mid-low)*(.11+.14*splash)*swell+(white-mid)*(.018+.025*splash);
     break
    }
    case 'flame':{
     const gust=pulse(t,.17,.14)+.5*pulse(t,.42,.27);
     phase+=(122-75*t+6*wave(t*11))/rate;
     sample=(1.8*low+.3*(mid-low)+.13*wave(phase)+.045*wave(phase*2.03))*gust*(.87+.13*wave(17*t));
     sample+=.11*(white-mid)*pulse(t,.12,.068);
     break
    }
    case 'explosion':{
     // A short crack, falling pitch and soft rumble under the fire burst.
     phase+=(65+185*Math.exp(-22*t))/rate;
     sample=(.32*wave(phase)+.13*wave(phase*2))*Math.exp(-9*t);
     sample+=(1.7*low+.36*mid)*Math.exp(-6*t)+.23*white*Math.exp(-36*t);
     break
    }
    case 'slash':{
     const arc=pulse(t,.094,.049);
     phase+=(1550*Math.exp(-12*t)+280)/rate;
     sample=(.51*(mid-low)+.12*(white-mid)+.085*wave(phase))*arc;
     sample+=.115*bell(t-.104,2280,15)+.054*bell(t-.104,3425,21);
     break
    }
    case 'coin':{
     for(const [start,hz] of [[0,1318.51],[.104,1975.53]]){
      const dt=t-start;
      sample=(sample||0)+.16*bell(dt,hz,7.8)+.07*bell(dt,2.11*hz,12)+.036*bell(dt,3.16*hz,18);
      if(dt>=0)sample+=.065*white*Math.exp(-dt*145)
     }
     break
    }
   }
   const fade=Math.min(1,t/.004,(duration-t)/.012);
   samples[i]=Math.tanh(sample)*fade
  }
  return samples
 }
 return {rate,render}
})();
