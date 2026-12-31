// Mono PCM generated once per effect. No downloads or speech-queue dependency.
const SoundArt=(()=>{
 const rate=24000, tau=Math.PI*2;
 const trimScale=name=>{
  const db=typeof SoundMixConfig!=='undefined'&&SoundMixConfig.trimDb?SoundMixConfig.trimDb[name]||0:0;
  return db?Math.pow(10,db/20):1
 };
 function applyTrim(samples,name){
  const scale=trimScale(name);
  if(scale===1)return samples;
  for(let i=0;i<samples.length;i++){
   const v=samples[i]*scale;
   samples[i]=Math.abs(v)>.98?Math.tanh(v):v
  }
  return samples
 }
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
 function sampleNavyBlasts(plan,rng=Math.random){
  const count=plan.minCount+Math.floor(rng()*(plan.maxCount-plan.minCount+1));
  const gaps=count-1;
  let chosen=null;
  for(let attempt=0;attempt<40;attempt++){
   const raw=[];
   let sum=0;
   for(let i=0;i<gaps;i++){
    const g=plan.minGapSec+rng()*(plan.maxGapSec-plan.minGapSec);
    raw.push(g);sum+=g;
   }
   const target=Math.min(plan.lastMaxSec,Math.max(gaps*plan.minGapSec+plan.minSpreadSec,sum));
   const scale=sum>plan.lastMaxSec?target/sum:1;
   const scaled=raw.map(g=>g*scale);
   const minG=Math.min(...scaled),maxG=Math.max(...scaled);
   if(minG>=plan.minGapSec-.01&&maxG<=plan.maxGapSec+.01&&(maxG-minG)>=plan.minSpreadSec){
    chosen=scaled;break
   }
  }
  if(!chosen){
   // Guaranteed non-uniform fallback if random draw misses spread constraint
   chosen=count===4?[.56,1.14,.78]:[.52,1.04,.64,.96];
  }
  const blasts=[];
  let t=0;
  for(let i=0;i<count;i++){
   const amp=i===0?1:+(plan.ampMin+rng()*(plan.ampMax-plan.ampMin)).toFixed(3);
   const echo=+(plan.echoMinSec+rng()*(plan.echoMaxSec-plan.echoMinSec)).toFixed(3);
   blasts.push([+t.toFixed(3),amp,echo]);
   if(i<gaps)t+=chosen[i];
  }
  return blasts
 }
 let lastNavyBlasts=[];
 function renderNavySinking(duration,options){
  const cfg=typeof SoundMixConfig!=='undefined'&&SoundMixConfig.navySinking?SoundMixConfig.navySinking:null;
  const len=Math.round(duration*rate),samples=new Float32Array(len);
  if(!cfg)return samples;
  const rng=options?.rng||Math.random;
  const blasts=options?.blasts||sampleNavyBlasts(cfg.boomPlan,rng);
  lastNavyBlasts=blasts;
  const iBlastEnd=Math.min(len,Math.round(cfg.blastEndSec*rate));
  const iFire0=Math.min(len,Math.round(cfg.fireStartSec*rate));
  const iFire1=Math.min(len,Math.round(cfg.fireEndSec*rate));
  const iSink0=Math.min(len,Math.round(cfg.bubbleStartSec*rate));
  const iEnd=Math.min(len,Math.round(cfg.endFadeSec*rate));
  let blastSeed=options?.seed!==undefined?options.seed:(((rng()*0x7fffffff)|0)^0x5a17c3d1);
  let seed=blastSeed^0x27d4eb2d;

  // Pass 1 (unchanged): 4-5 heavy resonant 45-180 Hz filtered-noise booms with concussive punch & long overlapping bass tails
  const blastFadeSamples=Math.round(.28*rate);
  for(let k=0;k<blasts.length;k++){
   const [t0,amp,echoSec]=blasts[k];
   const start=Math.round(t0*rate),end=Math.min(iBlastEnd,start+Math.round(1.95*rate));
   const echoOff=Math.round(echoSec*rate);
   let hp=0,lp1=0,lp2=0,midLP=0,rEnv=1,pEnv=1,tEnv=1,eEnv=0;
   const rStep=Math.exp(-1.65/rate),pStep=Math.exp(-12/rate),tStep=Math.exp(-65/rate),eStep=Math.exp(-2.3/rate);
   for(let i=start;i<end;i++){
    blastSeed=(blastSeed*1664525+1013904223)|0;
    const w=(blastSeed>>>9)*(1/4194304)-1;
    hp+=.0117*(w-hp);
    const band=w-hp;
    lp1+=.044*(band-lp1);
    lp2+=.044*(lp1-lp2);
    midLP+=.11*(band-midLP);
    const n=i-start,atk=n<96?n/96:1;
    if(n===echoOff)eEnv=.44;
    const rem=iBlastEnd-i,cut=rem<blastFadeSamples?rem/blastFadeSamples:1;
    const body=2.35*lp2*rEnv;
    const punch=1.15*(midLP-lp2)*pEnv;
    const onset=.14*(band-midLP)*tEnv;
    const echo=1.45*lp2*eEnv;
    samples[i]+=amp*atk*(.85*Math.tanh(1.65*(body+punch+onset))+.55*echo)*cut;
    rEnv*=rStep;pEnv*=pStep;tEnv*=tStep;eEnv*=eStep;
   }
  }

  // ใช้กระแสสุ่มเดิมเพื่อไม่ให้เสียงน้ำและฟองอากาศเปลี่ยนตามเสียงไฟ
  let low=0,deep=0,roar=0,air=0,draft=0;
  for(let i=iFire0;i<iEnd;i++){
   seed=(seed*1664525+1013904223)|0;
   const white=(seed>>>9)*(1/4194304)-1;
   low+=.038*(white-low);deep+=.011*(white-deep);
   const t=i/rate;
   if(i<iFire1){
    const entry=Math.min(1,(t-cfg.fireStartSec)/.18);
    const exit=Math.max(0,Math.min(1,(cfg.fireEndSec-t)/.6));
    const flicker=.72+.28*Math.sin(tau*2.8*t+.4*Math.sin(tau*.9*t));
    samples[i]+=entry*exit*flicker*.14*(low-deep);
    let flame=0;
    for(const [start,rise,length,strength] of cfg.flareUps){
     const age=t-start;
     if(age<=0||age>=length)continue;
     const phase=age<rise?age/rise:(length-age)/(length-rise);
     flame+=strength*phase*phase*(3-2*phase);
    }
    // เปิดย่านเสียงให้กว้างเมื่อไฟพุ่ง แล้วเหลือเสียงทุ้มพร่าช่วงหาง
    draft+=.0015*(white-draft);
    air+=(.09+.21*flame)*(white-air);
    roar+=(.048+.116*flame)*(air-roar);
    const gust=Math.max(.45,Math.min(1.55,1+draft*15));
    samples[i]+=flame*gust*(.86*(roar-deep)+.13*(air-roar));
   }
   if(i>=iSink0){
    const sinkEnv=Math.min(1,(t-cfg.bubbleStartSec)/.55)*Math.max(0,Math.min(1,(cfg.endFadeSec-t)/1.2));
    samples[i]+=sinkEnv*.18*(low-deep)*(.78+.22*Math.sin(tau*1.1*t));
   }
  }

  // Pass 3 (3.0-5.2s): Dry multi-splinter wood cracks (20-100ms fiber bursts) + short atonal wood strain (no drum/bongo pitch)
  for(let k=0;k<cfg.timberSnaps.length;k++){
   const [t0,spanMs,count,amp]=cfg.timberSnaps[k];
   const spanSec=spanMs/1000;
   // 3a. Multi-splinter dry fiber snaps spaced irregularly inside 20-100ms
   for(let s=0;s<count;s++){
    seed=(seed*1664525+1013904223)|0;
    const jitter=((seed>>>9)*(1/8388608));
    const frac=(s+jitter*.65)/Math.max(1,count);
    const st=Math.round((t0+frac*spanSec)*rate);
    const snapLen=Math.round((.009+.014*jitter)*rate);
    const en=Math.min(iEnd,st+snapLen);
    const sAmp=amp*(s===0||s===count-1?1:.55+.45*jitter);
    let lo=0,hi=0,env=1;
    const decay=Math.exp(-(150+180*(1-jitter))/rate);
    for(let i=st;i<en;i++){
     seed=(seed*1664525+1013904223)|0;
     const w=(seed>>>9)*(1/4194304)-1;
     // Dry woody bandpass (~650-2900 Hz) + tiny crisp transient edge, zero pitched sine
     lo+=.14*(w-lo);hi+=.56*(w-hi);
     const dry=(hi-lo)*1.15+(w-hi)*.24;
     samples[i]+=sAmp*cfg.crackGain*dry*env;
     env*=decay;
    }
   }
   // 3b. Short atonal wooden hull strain/creak immediately after splinter burst (irregular stick-slip grating, not a note)
   const cStart=Math.round((t0+spanSec*.55)*rate);
   const cLen=Math.round((.085+.045*(k%3)/2)*rate);
   const cEnd=Math.min(iEnd,cStart+cLen);
   let hp=0,lp1=0,lp2=0,slip=0;
   for(let i=cStart;i<cEnd;i++){
    seed=(seed*1664525+1013904223)|0;
    const w=(seed>>>9)*(1/4194304)-1;
    const u=(i-cStart)/cLen;
    const env=Math.min(1,u/.12)*Math.pow(1-u,1.6);
    // Irregular stick-slip micro-pulses (non-periodic) through woody low-mid band (~130-460 Hz)
    slip+=(.0045+.004*(1-u)+.0025*w);
    const grain=slip>=1?1:0;
    if(slip>=1)slip-=1;
    const exc=w*.45+grain*(w>0?.85:-.85);
    hp+=.034*(exc-hp);
    const b=exc-hp;
    lp1+=.12*(b-lp1);
    lp2+=.12*(lp1-lp2);
    samples[i]+=amp*.58*env*lp2;
   }
  }

  // Pass 4 (3.1-5.2s): Short crisp fire ember pops (3-12ms, never continuous hiss)
  for(let k=0;k<cfg.emberPops.length;k++){
   const [t0,amp]=cfg.emberPops[k];
   const start=Math.round(t0*rate),end=Math.min(iEnd,start+Math.round(.022*rate));
   let m=0,env=1;
   const step=Math.exp(-210/rate);
   for(let i=start;i<end;i++){
    seed=(seed*1664525+1013904223)|0;
    const w=(seed>>>9)*(1/4194304)-1;
    m+=.48*(w-m);
    const fireOnly=end<=Math.round(cfg.waterStartSec*rate);
    samples[i]+=amp*(fireOnly?cfg.crackGain:1)*(.52*(w-m)+.22*m)*env;
    env*=step;
   }
  }

  // Pass 5 (5.0-7.6s): Continuous heavy rushing water mass (non-rhythmic) + irregular glugs, large bubbles & splash drops
  const iWat0=Math.min(iEnd,Math.round(cfg.waterStartSec*rate));
  const iWat1=Math.min(iEnd,Math.round(cfg.waterEndSec*rate));
  // 5a. Continuous heavy rushing mass (steep rolloff above ~450 Hz so zero rain hiss, organic non-periodic turbulence)
  let wHp=0,wLp1=0,wLp2=0,wMid=0,turb=0;
  const wAmp=cfg.waterMass||.86;
  for(let i=iWat0;i<iWat1;i++){
   seed=(seed*1664525+1013904223)|0;
   const w=(seed>>>9)*(1/4194304)-1;
   const t=i/rate;
   const entry=Math.min(1,(t-cfg.waterStartSec)/.26);
   const exit=Math.max(0,Math.min(1,(cfg.waterEndSec-t)/.55));
   // Slow random-walk turbulence so mass flows continuously without repeating wind whooshes
   turb+=.00045*(w-turb);
   const flow=.82+.22*Math.sin(tau*.61*t+.7)+.14*Math.sin(tau*1.37*t+2.1)+1.6*turb;
   wHp+=.014*(w-wHp);
   const b=w-wHp;
   wLp1+=.072*(b-wLp1);
   wLp2+=.072*(wLp1-wLp2);
   wMid+=.145*(b-wMid);
   const heavy=1.35*wLp2+.28*(wMid-wLp2);
   samples[i]+=wAmp*entry*exit*Math.max(.45,flow)*heavy;
  }
  // 5b. Irregular hollow glug-glug gulps & large early bubbles from water onset
  for(let k=0;k<cfg.waterGlugs.length;k++){
   const [t0,f0,durSec,amp]=cfg.waterGlugs[k];
   const start=Math.round(t0*rate),end=Math.min(iEnd,start+Math.round(durSec*rate));
   let p=0,lp=0,env=1;
   const step=Math.exp(-4.5/(durSec*rate));
   const rise=f0*.78;
   for(let i=start;i<end;i++){
    seed=(seed*1664525+1013904223)|0;
    const w=(seed>>>9)*(1/4194304)-1;
    lp+=.09*(w-lp);
    const n=i-start,u=n/(end-start),atk=n<72?n/72:1;
    p+=tau*(f0+rise*u*u)/rate;
    const gulp=Math.sin(p)*(.78+.45*lp);
    samples[i]+=amp*.38*atk*env*gulp;
    env*=step;
   }
  }
  // 5c. Irregular liquid splash drops & heavy plops (short pitch-chirp + damped mid splash, no rain hiss)
  for(let k=0;k<cfg.waterDrops.length;k++){
   const [t0,f0,amp]=cfg.waterDrops[k];
   const start=Math.round(t0*rate),end=Math.min(iEnd,start+Math.round(.062*rate));
   let p=0,lo=0,hi=0,dEnv=1,sEnv=1;
   const dStep=Math.exp(-95/rate),sStep=Math.exp(-42/rate);
   for(let i=start;i<end;i++){
    seed=(seed*1664525+1013904223)|0;
    const w=(seed>>>9)*(1/4194304)-1;
    const n=i-start,dt=n/rate,atk=n<28?n/28:1;
    // Fast upward liquid droplet chirp ("plip/plop")
    p+=tau*(f0*(1+28*dt))/rate;
    const drop=.30*Math.sin(p)*atk*dEnv;
    // Short damped mid-band splash puff (~320-1150 Hz, zero high hiss)
    lo+=.075*(w-lo);hi+=.25*(w-hi);
    const splash=.36*(hi-lo)*atk*sEnv;
    samples[i]+=amp*(drop+splash);
    dEnv*=dStep;sEnv*=sStep;
   }
  }

  // Pass 6 (7.0-9.6s): Clustered multi-size underwater bubbles rising & fading cleanly before victory
  for(let k=0;k<cfg.bubbles.length;k++){
   const [t0,f0,durSec,amp]=cfg.bubbles[k];
   const start=Math.round(t0*rate),end=Math.min(iEnd,start+Math.round(durSec*rate));
   let p=0,env=1;
   const step=Math.exp(-4.2/(durSec*rate));
   const chirp=f0>240?260:f0>150?190:130;
   for(let i=start;i<end;i++){
    const n=i-start,atk=n<54?n/54:1;
    p+=tau*(f0+chirp*(n/rate))/rate;
    samples[i]+=amp*.34*atk*env*Math.sin(p);
    env*=step;
   }
  }

  // Final soft-limit + clean tail fade before endFadeSec (0.00000 at 9.85-10.0s so victory never overlaps)
  const fadeStart=Math.round(9.60*rate),fadeLen=Math.max(1,iEnd-fadeStart);
  for(let i=0;i<iEnd;i++){
   const tail=i>fadeStart?(iEnd-i)/fadeLen:1;
   const head=i<96?i/96:1;
   samples[i]=Math.tanh(samples[i]*.78*tail)*head;
  }
  return samples
 }
 function render(name,options){
  if(name==='victory'||name==='defeat')return applyTrim(jingle(name==='victory'),name);
  if(name==='navySinking'){
   const sec=typeof NavalConfig!=='undefined'&&NavalConfig.sinkingMs?NavalConfig.sinkingMs/1000:10;
   return applyTrim(renderNavySinking(sec,options),name)
  }
  const duration={wake:5,flame:.97,slash:.37,coin:.72,explosion:.74,sword:.68,
   mazeKey:.42,mazeBump:.16,mazeDeadEnd:.38,mazeChest:.46,mazeReset:.26,shopPenalty:.34,
   navalLoad:.28,navalFuse:.42,cannonRepair:.54,spyglassFind:.56,coinTick:.07,
   fishBite:.26,fishEscape:.40,diveBoard:.30,milestone:.64,timerTick:.08,uiTap:.065,quizStamp:.095,
   shipBell:.58,navyHorn:.62,
   correctAnswer:1.12,wrongAnswer:.81,buzzer:.31,correct:.45,fishCatch:1.75,fishEntry:1.6,castWhistle:2,hookSplash:.68}[name];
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
    case 'wrongAnswer':{
     // เสียงตอบผิดสองจังหวะ เวลาเป็นวินาที ยืดช่วงหลังเพื่อให้ได้ยินชัดก่อนหางเสียงจาง
     const u=t<.185?t:t-.185,hold=t<.185?.13:.445;
     const env=Math.min(1,u/.004)*Math.exp(-Math.max(0,u-hold)*24);
     // ความถี่ฐาน 74 เฮิรตซ์ เพิ่มเสียงคู่และฮาร์มอนิกให้เกิดเสียงสั่นแบบบัซเซอร์
     const p=74*u;
     sample=env*(.074*wave(p)+.052*wave(1.5*p)+.061*wave(3*p)+.084*wave(5*p)
      +.072*wave(12*p)+.081*wave(13*p)+.032*wave(16.5*p)+.045*mid+.12*white*Math.exp(-u*65));
     break
    }
    case 'buzzer':{
     const p=t*178-58*t*t;
     sample=.14*Math.tanh(2.6*wave(p))+.065*wave(p*1.045)+.04*wave(3*p);
     break
    }
    case 'correctAnswer':
     // กระดิ่งสูง–ต่ำสองรอบ ความถี่เป็นเฮิรตซ์ ระยะห่างเป็นวินาที เว้นนานขึ้นจะได้จังหวะช้าลง
     sample=0;
     for(let n=0;n<4;n++){
      const u=t-n*.105,f=n%2?885:1115;
      if(u<0)break;
      const ring=Math.min(1,u/.003)*Math.exp(-4*u-12*Math.max(0,u-.074));
      sample+=.19*ring*(wave(f*u)+.095*wave(4*f*u))
       +.026*bell(u,f,5)+.012*bell(u-.052,f-2,6);
     }
     break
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
    case 'sword':{
     const draw=pulse(t,.105,.068);
     phase+=(880+2200*t+90*wave(t*24))/rate;
     sample=(.38*(mid-low)+.10*(white-mid)+.085*wave(phase))*draw;
     sample+=.14*bell(t-.16,1760,8.5)+.065*bell(t-.16,2816,12.5);
     sample+=.13*bell(t-.235,2637.02,9.5)+.11*bell(t-.31,3520,11.5);
     break
    }
    case 'mazeKey':
     sample=.14*bell(t,1174.66,11)+.06*bell(t,2349.32,16)
      +.15*bell(t-.075,1760,10)+.13*bell(t-.15,2349.32,9.5);
     break
    case 'mazeBump':{
     phase+=(145-68*t/duration)/rate;
     const thud=Math.exp(-26*t);
     sample=(.26*wave(phase)+.09*wave(2*phase)+.45*low)*thud;
     break
    }
    case 'mazeDeadEnd':
     sample=.15*bell(t,440,9)+.05*bell(t,880,14)
      +.17*bell(t-.14,311.13,7.5)+.055*bell(t-.14,622.25,12);
     break
    case 'mazeChest':{
     phase+=(260+180*Math.sin(Math.min(1,t/.18)*Math.PI))/rate;
     const latch=(.22*wave(phase)+.35*(mid-low))*pulse(t,.055,.032);
     const pop=(.18*wave(t*180)+.28*low)*pulse(t,.15,.042);
     sample=latch+pop+.14*bell(t-.17,1318.51,9)+.14*bell(t-.245,1975.53,8.5);
     break
    }
    case 'mazeReset':{
     const sweep=pulse(t,.12,.065);
     phase+=(540-260*t/duration)/rate;
     sample=(.28*(mid-low)+.08*wave(phase))*sweep+.09*bell(t-.03,523.25,13)+.08*bell(t-.11,392,12);
     break
    }
    case 'shopPenalty':{
     phase+=(220-80*t/duration)/rate;
     sample=.14*bell(t,880,15)+.16*bell(t-.095,415.3,9.5)+.11*wave(phase)*Math.exp(-18*t)+.22*low*pulse(t,.10,.055);
     break
    }
    case 'navalLoad':{
     // Heavy iron ball seated in barrel + crisp metallic ready clink.
     phase+=(175-70*t/duration)/rate;
     const seat=(.30*wave(phase)+.42*low)*pulse(t,.05,.032);
     sample=seat+.14*bell(t-.085,740,14)+.12*bell(t-.135,1108.73,13);
     break
    }
    case 'navalFuse':{
     // Crisp sizzling spark and burning powder fuse hiss before cannon fire.
     const burn=Math.min(1,t/.03)*Math.exp(-1.6*t);
     const crackle=Math.pow(Math.max(0,Math.abs(white)-.62),1.6)*3.2;
     phase+=(1400+900*wave(t*19))/rate;
     sample=((.32*(white-mid)+.16*(mid-low)+.06*wave(phase))*burn)+.28*crackle*burn;
     break
    }
    case 'cannonRepair':{
     // Two crisp hammer-on-iron clangs followed by a brief ready chime.
     for(const start of [0,.185]){
      const dt=t-start;
      if(dt>=0){
       sample=(sample||0)+.14*bell(dt,680,14)+.11*bell(dt,1190,17)+.075*bell(dt,1920,21);
       sample+=.20*(white-mid)*Math.exp(-dt*120)+.16*low*Math.exp(-dt*45);
      }
     }
     sample=(sample||0)+.11*bell(t-.33,1046.5,11);
     break
    }
    case 'spyglassFind':
     // Bright ascending discovery sparkle when spotting the treasure barrel.
     sample=.12*bell(t,880,11)+.12*bell(t-.08,1174.66,10.5)
      +.13*bell(t-.16,1567.98,10)+.14*bell(t-.24,2093,9)
      +.08*(mid-low)*pulse(t,.18,.11);
     break
    case 'coinTick':
     // Soft, short metallic tick for coin count-up steps.
     sample=.11*bell(t,1760,34)+.05*bell(t,2637.02,42);
     break
    case 'fishBite':
     // Quick underwater tug plop + short bubble burst when a fish bites the hook.
     sample=.22*bell(t,280+520*t,18)+.16*bell(t-.065,540+380*t,20)
      +(.48*low+.26*mid)*pulse(t,.08,.055);
     break
    case 'fishEscape':{
     // Soft descending water slip when the fish gets away.
     phase+=(520-260*t/duration)/rate;
     sample=.15*wave(phase)*Math.exp(-5.5*t)+.12*bell(t-.11,329.63,9.5)
      +(.28*low+.14*mid)*pulse(t,.12,.09);
     break
    }
    case 'diveBoard':
     // Short water-surface climb splash without coin/victory tones.
     sample=(.54*low+.30*mid+.10*white)*pulse(t,.09,.065)
      +.15*bell(t-.05,340+280*t,16);
     break
    case 'milestone':
     // Bright 4-note celebratory chime for star unlock milestones.
     sample=.13*bell(t,1046.5,9.5)+.13*bell(t-.095,1318.51,9.5)
      +.14*bell(t-.19,1567.98,9)+.16*bell(t-.285,2093,7.5)+.06*bell(t-.285,3135.96,10);
     break
    case 'timerTick':
     // Gentle, low-volume countdown tick for the final seconds of a dragon shot.
     sample=.095*bell(t,880,38)+.04*bell(t,1760,48);
     break
    case 'uiTap':{
     // Very soft paper/wood tap for menu navigation and dialog open/close.
     phase+=(420-180*t/duration)/rate;
     sample=(.11*wave(phase)+.18*(mid-low))*Math.exp(-42*t);
     break
    }
    case 'quizStamp':{
     // Soft tactile stamp thump + gentle pop when selecting a choice or placing a mark.
     phase+=(310-130*t/duration)/rate;
     sample=(.13*wave(phase)+.16*low)*Math.exp(-32*t)+.075*bell(t-.012,780,30);
     break
    }
    case 'shipBell':{
     // Crisp brass ship bell double-ring when opening a merchant ship raid.
     for(const start of [0,.185]){
      const dt=t-start;
      if(dt>=0){
       sample=(sample||0)+.13*bell(dt,1046.5,8.5)+.08*bell(dt,2093,11)+.05*bell(dt,2878,15);
       sample+=.07*(white-mid)*Math.exp(-dt*140);
      }
     }
     break
    }
    case 'navyHorn':{
     // Short two-note brass bugle call when encountering the Royal Navy.
     const note=t<.21?392:523.25;
     const dt=t<.21?t:t-.21;
     const env=Math.min(1,dt/.025)*Math.exp(t<.21?-4.2*dt:-3.6*dt);
     phase+=note/rate;
     sample=.14*env*(wave(phase)+.52*wave(2*phase)+.28*wave(3*phase)+.12*wave(4*phase));
     break
    }
   }
   const fade=Math.min(1,t/.004,(duration-t)/.012);
   samples[i]=Math.tanh(sample)*fade
  }
  return applyTrim(samples,name)
 }
 return {rate,render,sampleNavyBlasts,lastNavyBlasts:()=>lastNavyBlasts.map(b=>b.slice())}
})();
