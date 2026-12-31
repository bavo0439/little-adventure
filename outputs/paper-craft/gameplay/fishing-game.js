const FishingGame=(()=>{
 const ticks={easy:fishTickSecondEasy,normal:fishTickSecondNormal,hard:fishTickSecondHard}
 const {widths}=FishingConfig
 let gear
 function equippedStats(crew){
  const slots=crew.fishingEquipment??={}
  const total={hp:0,dmg:0}
  for(const [slot,id] of Object.entries({...defaultFishingEquipment,...slots})){
   const selected=fishingEquipment[id]?.subtype===slot?id:defaultFishingEquipment[slot]
   const item=fishingEquipment[selected]
   if(item?.type!=='fishing_equipment'||item.subtype!==slot)continue
   slots[slot]=selected
   total.hp+=item.hp
   total.dmg+=item.dmg
  }
  return total
 }
 const fleeing='translate(-50%,-50%) rotate(22deg) scaleX(-1)'
 let tickStart
 let segmentStart,segmentFraction,reelOffset,reelStart,squintUntil
 let enteredFullscreen=false
 let panel,fish,boat,line,answers,question,round,hooked,phase,clock,last,spawnAt,emptyAt,castAt,attackAt,interval,position,animation
 const el=id=>panel.querySelector('#'+id)
 function roll(random=GameRandom.next,guaranteed=false){
  let n=random()*(guaranteed?100-fishStats.none.chance:100)
  for(const [size,stat] of Object.entries(fishStats)){
   if(guaranteed&&size==='none')continue
   n-=stat.chance
   if(n<0)return size
  }
  return 'none'
 }
 function spawn(size,entering=false){
  if(size==='none'||fish.length>=fishMaxCount)return
  const lane=[0,1,2].find(i=>!fish.some(f=>f.lane===i))
  const variant=GameRandom.integer(FishingArt.types[size].length)
  const b=document.createElement('button')
  b.className='fswimmer'
  b.ariaLabel=FishingArt.types[size][variant][0]
  b.innerHTML=FishingArt.fish(size,variant)
  b.style.setProperty('--size',widths[size])
  const {minSpeed,speedSpread,leftChance}=FishingConfig.swim
  const dir=GameRandom.next()<leftChance?-1:1
  const f={size,lane,b,dir,phase:GameRandom.next()*6.28,speed:minSpeed+GameRandom.next()*speedSpread,
   x:entering?(dir>0?-13:113):[26,70,40][lane]+GameRandom.next()*12-6}
  fish.push(f)
  el('fschool').append(b)
  b.onclick=()=>hook(f)
  swim(f,0)
 }
 function swim(f,dt){
  const t=clock/1000+f.phase
  f.x+=f.dir*f.speed*(1+.28*Math.sin(t*1.5))*dt
  const edge=50*f.b.offsetWidth/panel.clientWidth+2
  if(f.dir>0&&f.x>100-edge||f.dir<0&&f.x<edge)f.dir*=-1
  f.y=46+f.lane*19+3*Math.sin(t)+1.5*Math.cos(t*.6)
  f.b.style.left=f.x+'%'
  f.b.style.top=f.y+'%'
  f.b.style.transform=`translate(-50%,-50%) rotate(${Math.cos(t)*4}deg) scaleX(${-f.dir})`
 }
 const escapeLine='ปลาหนีไปแล้ว ออกเดินทางกันต่อ'
 function fishArrived(){
  if(emptyAt!==null)speak('ปลามาแล้ว จับปลากันเถอะ')
  emptyAt=null
 }
 function callFish(){
  if(phase!=='swim')return
  if(fish.length>=fishMaxCount){
   const [old]=fish.splice(GameRandom.integer(fish.length),1)
   old.b.remove()
  }
  spawn(roll(GameRandom.next,true))
  fishArrived()
 }
 function population(){
  const full=fish.length>=fishMaxCount
  fish=fish.filter(f=>{
   if(GameRandom.next()*100>=fishFleeChance)return true
   f.b.disabled=true
   f.b.style.transform=fleeing
   f.b.animate([{opacity:1},{opacity:0,translate:'180px 73px'}],{duration:FishingConfig.fleeMs}).onfinish=()=>f.b.remove()
   return false
  })
  if(!full)spawn(roll(),true)
  if(fish.length)fishArrived()
  else emptyAt??=spawnAt
 }
 let sceneSound,fightStart,splashed,biteAt
 const {flightMs,circleMs}=FishingConfig
 function sceneCue(play){
  sceneSound?.source.stop()
  sceneSound=play()
 }
 let deadline,energyWarned
 function checkDeadline(){
  const remaining=deadline-performance.now()
  const seconds=Math.max(0,Math.ceil(remaining/1000))
  const bar=el('ffightTime')
  const fraction=Math.max(0,remaining)/(fishFightLimitSeconds*1000)
  bar.firstElementChild.style.clipPath='inset(0 '+(1-fraction)*100+'% 0 0)'
  if(bar.ariaValueNow!==String(seconds))bar.ariaValueNow=String(seconds)
  if(!energyWarned&&fraction>0&&fraction<=FishingConfig.energyWarning){
   energyWarned=true
   speak('ใกล้หมดแรงแล้ว สู้ๆนะกัปตัน',[],el('fenergy'))
  }
  if(remaining>0)return false
  finish('escaped')
  return true
 }
 function hook(f){
  if(phase!=='swim'||!fish.includes(f))return
  phase='cast';hooked=f;castAt=clock;position=0
  fish.forEach(other=>{if(other!==f)other.b.remove()})
  f.b.disabled=true
  const view=f.b.firstElementChild.viewBox.baseVal
  f.b.style.setProperty('--pivot',100*(11-view.x)/view.width+'% 55.83%')
  hush()
  splashed=false;biteAt=null
  panel.classList.add('fighting','casting')
  el('fhook').hidden=false
  sceneCue(GameSound.castWhistle)
  boat.style.left='0%'
  f.b.style.transform=fleeing
  f.b.style.top='55%'
  f.b.style.left='60%'
  if(Advanced.active)el('fcall').hidden=true
  interval=ticks[state.difficulty]*1000
  line.hidden=false;drawLine()
 }
 let lift,jerkStart,rod,hand,captain,reelFrom,swing=0
 const {backswing,returnTime,swimBack}=FishingConfig
 const releaseAt=backswing+FishingConfig.releaseDelayMs
 function rodTip(elapsed=clock-jerkStart){
  if(phase==='cast'){
   const t=Math.min(1,(clock-castAt)/FishingConfig.castMs)
   const swing=Math.sin(Math.PI*t)*(1-t)
   captain.setAttribute('transform','rotate('+(-10*swing)+' 169 143)')
   hand.setAttribute('transform','rotate('+(-38*swing)+' 380 280)')
   rod.setAttribute('transform','rotate('+(-32*swing)+' 196.2 93.2)')
  }
  if(jerkStart!=null){
   const amount=elapsed<backswing?reelFrom.swing+(1-reelFrom.swing)*Math.sin(elapsed/backswing*Math.PI/2):
    (1+Math.cos(Math.min(1,Math.max(0,elapsed-releaseAt)/returnTime)*Math.PI))/2
   swing=amount
   captain.setAttribute('transform','rotate('+(-10*amount)+' 169 143)')
   hand.setAttribute('transform','rotate('+(-42*amount)+' 380 280)')
   // Foreshorten the overhead arc so the tip stays inside the sky.
   const height=1-.54*Math.sin(amount*Math.PI/2)
   rod.setAttribute('transform',`translate(196.2 93.2) scale(1 ${height}) rotate(${-101*amount}) translate(-196.2 -93.2)`)
   if(elapsed>=releaseAt+swimBack)jerkStart=null
  }
  return new DOMPoint(352,54).matrixTransform(rod.getScreenCTM())
 }
 function castScene(x,y,w,h){
  const elapsed=clock-castAt
  const flight=Math.min(1,elapsed/flightMs)
  const orbit=Math.min(1,Math.max(0,(elapsed-flightMs)/circleMs))
  const hook=el('fhook'),b=hooked.b
  const bob=3*Math.sin(orbit*Math.PI*4)
  const tx=x+(.65*w-x)*flight
  const ty=y+(.34*h-hook.offsetHeight*22/190-y)*flight-Math.sin(flight*Math.PI)*h*.105+bob
  hook.style.left=tx+'px';hook.style.top=ty+'px'
  if(flight===1&&!splashed){
   splashed=true;b.classList.add('circling');el('fripple').hidden=false
   sceneCue(GameSound.hookSplash)
  }
  // Swim an ellipse below the float, then bring the mouth to the hook.
  const loop=Math.min(1,orbit/.88)
  const a=loop*4*Math.PI
  const approach=Math.max(0,(orbit-.88)/.12)
  const hx=tx-hook.offsetWidth*.4,hy=ty+hook.offsetHeight*153/190
  const radius=Math.min(w*.115,h*.12)
  const cx=.6*w*(1-flight)+(hx-radius*Math.cos(a))*flight
  const cy=.55*h*(1-flight)+(hy+radius*.48*Math.sin(a))*flight
  const angle=approach*22+12*Math.cos(a)
  const dir=approach>0?-1:-Math.tanh(6*Math.sin(a)+.6)
  b.style.transform='translate(-50%,-50%) rotate('+(-angle)+'deg) scaleX('+dir+')'
  b.style.left=cx+'px';b.style.top=cy+'px'
  if(approach>0){
   const mouth=new DOMPoint(11,67).matrixTransform(b.firstElementChild.getScreenCTM())
   b.style.left=(cx+(hx-mouth.x)*approach)+'px'
   b.style.top=(cy+(hy-mouth.y)*approach)+'px'
  }
  if(orbit===1&&biteAt===null){
   biteAt=clock
   sceneCue(GameSound.fishBite)
   speak('ปลากินเบ็ดแล้ว กัปตัน',[],null,null,'excited')
  }
  return {x:tx,y:ty}
 }
 function startFight(){
    const b=hooked.b
    phase='fight';fightStart=clock;tickStart=clock;attackAt=tickStart+interval
    deadline=performance.now()+fishFightLimitSeconds*1000
    energyWarned=false
    segmentStart=clock;segmentFraction=0;reelOffset=0;reelStart=clock;squintUntil=0
    panel.classList.remove('casting')
    el('fhook').hidden=el('fripple').hidden=true
    b.classList.remove('circling')
    el('fmouthHook').hidden=el('fhookTip').hidden=false
    b.classList.add('swimming')
    b.style.transform=fleeing
    el('ftitle').hidden=true;el('fmath').hidden=el('fquiz').hidden=false;ask()
 }
 function drawLine(){
  if(!hooked)return
  const tipPosition=rodTip(),svg=hooked.b.firstElementChild,p=panel.getBoundingClientRect()
  const x=tipPosition.x-p.left,y=tipPosition.y-p.top
  if(phase==='lift'||(phase==='end'&&panel.classList.contains('landed'))){
   const t=Math.min(1,(clock-lift.start)/FishingConfig.liftRiseMs)
   const turn=1-Math.pow(1-Math.min(1,t*2),3)
   const rise=t*t*(3-2*t)
   const b=hooked.b
   b.style.transform='translate(-50%,-50%) rotate('+(22-112*turn)+'deg) scaleX(-1)'
   // Anchor the mouth, keeping the original scale even if the tail stays submerged.
   const tip=new DOMPoint(11,67).matrixTransform(svg.getScreenCTM())
   const targetY=y+(p.height*.34-y)*.22
   const rect=b.getBoundingClientRect()
   b.style.left=(rect.left+rect.width/2-p.left+lift.x+(x-lift.x)*turn-tip.x)+'px'
   b.style.top=(rect.top+rect.height/2-p.top+lift.y+(targetY-lift.y)*rise-tip.y)+'px'
  }
  const mouth=new DOMPoint(11,67).matrixTransform(svg.getScreenCTM())
  const target=phase==='cast'?castScene(x,y,p.width,p.height):mouth
  let u=target.x-p.left-x,v=target.y-p.top-y
  if(phase!=='cast'){
   const end=el('fmouthHook')
   const tilt=phase==='fight'?-.48:Math.max(-.45,Math.min(.22,Math.atan2(u,v)))
   end.style.left=(x+u)+'px';end.style.top=(y+v)+'px'
   end.style.transform='translate(-50%,-100%) rotate('+(-tilt)+'rad)'
   el('fhookTip').style.cssText=end.style.cssText
   const eye=new DOMPoint(31,10).matrixTransform(end.firstElementChild.getScreenCTM())
   u=eye.x-tipPosition.x;v=eye.y-tipPosition.y
  }
  line.style.cssText=`left:${x}px;top:${y}px;width:${Math.hypot(u,v)}px;transform:rotate(${Math.atan2(v,u)}rad)`
 }
 function ask(){
  question=FireMath.question(state.difficulty)
  if(question.bonusMs){
   segmentFraction=tickFraction()
   segmentStart=clock
   attackAt+=question.bonusMs
  }
  round=FireMath.round({...question,ms:fishQuestionSeconds*1000},clock)
  el('fstatus').textContent=''
  FishingQuiz.show(question,clock,(b,value)=>{
   if(phase!=='fight'||!answers.contains(b)||checkDeadline())return
   const result=round.resolve(value,clock)
   if(!result)return
   if(result==='timeout')return ask()
   GameSound.answer(result==='hit')
   if(result==='retry'){b.disabled=true;el('fstatus').textContent='ลองอีกครั้ง';return}
   pull(result==='hit'?-gear.dmg:fishStats[hooked.size].dmg*FishingConfig.missDamageRatio)
   if(phase==='fight')ask()
  })
 }
 function tickFraction(){
  return segmentFraction+(1-segmentFraction)*(clock-segmentStart)/(attackAt-segmentStart)
 }
 function react(){
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   reelFrom={x:parseFloat(hooked.b.style.left),y:parseFloat(hooked.b.style.top),swing}
   jerkStart=clock
  }
  squintUntil=clock+releaseAt
  hooked.b.classList.add('squint')
  if(jerkStart==null)blowBubbles()
 }
 function blowBubbles(){
  const mouth=new DOMPoint(11,67).matrixTransform(hooked.b.firstElementChild.getScreenCTM())
  const count=Math.random()<.5?2:3
  for(let i=0;i<count;i++){
   const bubble=document.createElement('i')
   bubble.className='fanswerBubble'
   bubble.style.left=mouth.x+'px'
   bubble.style.top=mouth.y+'px'
   bubble.style.width=(7+Math.random()*9)+'px'
   panel.append(bubble)
   const drift=(i%2?-1:1)*(12+Math.random()*25)
   bubble.animate([{opacity:.95,transform:'translate(-50%,-50%) scale(.5)'},
    {opacity:0,transform:'translate('+drift+'px,-15vh) scale(1.3)'}],
    {duration:FishingConfig.bubbleMs,delay:i*FishingConfig.bubbleStaggerMs,fill:'both'}).onfinish=()=>bubble.remove()
  }
 }
 function remainingOffset(){
  return reelOffset*Math.max(0,1-(clock-reelStart)/FishingConfig.reelMs)**2
 }
 // The mouth follows the line; the body pivots around it and the tail follows a beat later.
 function struggle(){
  const t=(clock-fightStart)/1000,seed=hooked.phase
  const size=widths[hooked.size]
  const beat=t*17/(1+.09*size)+seed+1.2*Math.sin(3.1*t+seed)
  const burst=(1+Math.sin(3.1*t+seed))*.5
  const effort=Math.min(1.4,.5+.5*burst+Math.max(0,(squintUntil-clock)/FishingConfig.squintMs))
  const sway=Math.sin(4.2*t+seed+.65*Math.sin(2.3*t))
  const angle=(14*sway+5*effort*Math.sin(beat))/(1+.095*size)
  const reach=Math.min(panel.clientHeight*.034,10+size*3)
  const x=reach*(.56*Math.sin(t*5.7+seed)+.22*Math.sin(beat*.5))
  const y=reach*(.92*sway+.24*Math.sin(t*7.3))
  const tail=clock<squintUntil?1.35*Math.sin(38*t+seed):effort*Math.sin(beat-1.15)
  const style=hooked.b.style
  style.setProperty('--sway','translate('+x+'px,'+y+'px) rotate('+angle+'deg)')
  style.setProperty('--beat','rotate('+(tail*24)+'deg) scaleX('+(1-.29*Math.abs(tail))+')')
 }
 function moveFish(){
  struggle()
  const stats=fishStats[hooked.size]
  // Keep completed ticks exact. Only interpolate the remaining part of this tick.
  const limit=stats.hp*gear.hp
  const current=position+tickFraction()*stats.dmg*stats.hp
  const ratio=Math.max(-1,Math.min(1,(current+remainingOffset())/limit))
  let x=60+40*ratio,y=55+ratio*(ratio<0?21:14)
  if(jerkStart!=null){
   const elapsed=clock-jerkStart
   if(!reelFrom.held){
    // Double the visual pull only. The boat is at ratio -1 on the catch path.
    const peak=Math.max(-1,(reelFrom.x-60)/40-2*gear.dmg/stats.hp)
    const progress=Math.sin(Math.min(1,elapsed/backswing)*Math.PI/2)
    x=reelFrom.x+(60+40*peak-reelFrom.x)*progress
    y=reelFrom.y+(55+peak*(peak<0?21:14)-reelFrom.y)*progress
    if(elapsed>=backswing)reelFrom.held={x,y,bubbles:true}
   }
   if(reelFrom.held){
    const held=reelFrom.held
    const u=Math.max(0,Math.min(1,(elapsed-releaseAt)/swimBack))
    const progress=u*u*(3-2*u)
    x=held.x+(x-held.x)*progress
    y=held.y+(y-held.y)*progress
   }
  }
  hooked.b.style.left=x+'%'
  hooked.b.style.top=y+'%'
  if(jerkStart!=null&&reelFrom.held?.bubbles){
   reelFrom.held.bubbles=false
   blowBubbles()
  }
  if(phase==='fight'&&Math.abs(current)>=limit)finish(current<0?'caught':'escaped')
 }
 function pull(damage){
  if(damage<0)react()
  const delta=damage*(damage>0?fishStats[hooked.size].hp:gear.hp)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   reelOffset=remainingOffset()-delta
   reelStart=clock
  }
  position+=delta
  el('fstatus').textContent=damage<0?'ดึงเข้า '+(-damage):'ปลาดึงหนี '+damage
  moveFish()
 }
 function fishIcon(){
  const icon=$('fishBadge').cloneNode(true)
  icon.removeAttribute('id')
  icon.setAttribute('aria-label','ปลา')
  icon.classList.add('fishIcon')
  return icon
 }
 function finish(result){
  if(phase==='end')return
  phase='end'
  const reward=result==='caught'?fishStats[hooked.size].hp*fishRewardPerHP:0
  CurrencyManager.add('fish',reward,state)
  Fishing.consume(state)
  save()
  if(!Advanced.active){
   JumpingFish.show(state.fishingArea,cam,state.secondFishingArea,state.thirdFishingArea,state.fourthFishingArea)
   Fishing.update()
  }
  if(result==='empty'){
   const scene=panel
   el('fcall')?.remove()
   GameSound.fishEscape()
   speak(escapeLine,[],null,()=>{if(panel===scene)close()})
   return
  }
  el('fresult').textContent=reward?'เย้, ตกปลาได้แล้วกัปตัน':escapeLine
  if(reward){
   const portrait=hooked.b.firstElementChild.cloneNode(true)
   portrait.removeAttribute('aria-hidden')
   portrait.setAttribute('role','img')
   portrait.setAttribute('aria-label',hooked.b.ariaLabel)
   el('fprize').append(portrait)
   el('fgain').append('+'+reward,' ',fishIcon())
   el('fprize').hidden=el('fgain').hidden=false
  }
  el('ftotal').textContent='ปลาสะสม '+state.crew.fish+' ตัว'
  if(reward){
   el('fmath').hidden=el('fquiz').hidden=true
   if(jerkStart!=null)phase='won'
   else startLift()
   return
  }
  GameSound.fishEscape()
  showResult()
 }
 function startLift(){
   GameSound.fishCatch()
   const mouth=new DOMPoint(11,67).matrixTransform(hooked.b.firstElementChild.getScreenCTM())
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
   lift={start:clock-(reduced?FishingConfig.liftRiseMs:0),x:mouth.x,y:mouth.y}
   phase='lift'
   panel.classList.add('landed')
   drawLine()
 }
 function showResult(){
  if(phase==='lift')GameSound.result('victory')
  phase='end'
  el('fend').hidden=false
  el('fback').focus()
  speak(el('fresult').textContent)
 }
 function step(now){
  const dt=document.hidden?0:Math.min(now-last,1000)
  last=now;clock+=dt
  if(phase==='swim'){
   boat.style.left=((panel.clientWidth-boat.offsetWidth)*(.5+.42*Math.sin(clock/6200)))+'px'
   fish.forEach(f=>swim(f,dt/1000))
   if(clock>=spawnAt){population();spawnAt+=fishSpawnTickSeconds*1000}
   if(emptyAt!==null&&clock-emptyAt>=fishEmptyTimeoutSeconds*1000)finish('empty')
  }else if(phase==='won'){
   moveFish();drawLine()
   if(clock-jerkStart>=releaseAt)startLift()
  }else if(phase==='lift'){
   drawLine()
   if(clock-lift.start>=FishingConfig.liftMs)showResult()
  }else if(phase==='cast'||phase==='fight'){
   if(phase==='cast'){
    drawLine()
    if(biteAt!==null&&clock-biteAt>=FishingConfig.biteMs)startFight()
   }
   if(phase==='fight'){
    if(checkDeadline())return
    if(clock>=squintUntil&&squintUntil){hooked.b.classList.remove('squint');squintUntil=0}
    if(clock>=attackAt){
     tickStart=attackAt;attackAt=tickStart+interval
     segmentStart=tickStart;segmentFraction=0
     const stats=fishStats[hooked.size]
     position+=stats.dmg*stats.hp
     el('fstatus').textContent='ปลาดึงหนี '+stats.dmg
    }
    moveFish();drawLine()
    if(phase==='fight'){
     if(clock>=round.end)ask()
     else FishingQuiz.update(clock)
    }
   }
  }
  if(phase==='end'&&hooked){
   drawLine()
   if(!hooked.b.getAnimations().length)return
  }
  if(panel&&(phase!=='end'||hooked))animation=requestAnimationFrame(step)
 }
 function close(){
  if(!panel)return
  if(phase==='end'&&panel.classList.contains('landed'))GameSound.stopMusic()
  if(enteredFullscreen&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{})
  enteredFullscreen=false
  sceneSound?.source.stop();sceneSound=null
  window.removeEventListener('resize',drawLine)
  cancelAnimationFrame(animation)
  panel.close();panel.remove();panel=null;phase=null;fish=[];hooked=null
  hush()
  if(Advanced.active)return Advanced.miniGames()
  Fishing.update();hint()
 }
 function open(demo=false){
  if(panel)return
  gear=equippedStats(state.crew)
  if(!Advanced.active)pausePlay()
  if(!demo&&document.fullscreenEnabled&&!document.fullscreenElement&&navigator.userActivation?.isActive){
   document.documentElement.requestFullscreen().then(()=>{
    if(panel)enteredFullscreen=true
    else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
   }).catch(()=>{}) // The viewport-sized dialog also works without browser fullscreen.
  }
  panel=document.createElement('dialog')
  panel.id='fishingGame';panel.ariaLabel='Fishing'
  panel.innerHTML=`<div id="fsky"></div><div id="fsea"></div>
   <div id="freef">${FishingArt.reef()}</div>${FishingArt.longKelp()}
   <i id="fline" hidden></i><div id="fmath" role="img" hidden></div><div id="fboat">${FishingArt.boat()}</div>
   <i id="fripple" hidden></i><div id="fhook" hidden>${FishingArt.basic_fishing_hook}</div><div id="fmouthHook" hidden>${FishingArt.mouthHook}</div><div id="fschool"></div>
   <div id="fhookTip" hidden>${FishingArt.hookTip}</div>
   <b id="ftitle">Fishing</b><span id="fscore">${state.crew.fish||0}</span>
   <button id="fexit" aria-label="กลับแผนที่">×</button>
   <div id="fquiz" hidden><div id="ffightTime" role="progressbar" aria-label="เวลาตกปลาที่เหลือ (วินาที)" aria-valuemin="0" aria-valuemax="${fishFightLimitSeconds}"><i></i></div>
    <svg id="fenergy" viewBox="0 0 64 64" aria-label="พลังงาน" role="img">
     <circle cx="32" cy="32" r="30" fill="#fff4cd" stroke="#78401d" stroke-width="3"/>
     <g stroke="#39253a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path fill="#ffbd74" d="M11 45Q9 36 19 18L30 11Q34 9 39 17L37 21Q33 25 25 23L23 36Q28 32 33 35C41 23 54 33 55 44Q49 54 32 52L16 50Q12 50 11 45Z"/>
      <path fill="#eb854a" stroke="none" d="M13 43Q24 50 38 46Q50 45 53 40L54 44Q46 54 18 49Q13 49 13 43"/>
      <path fill="none" d="M23 36L21 41M33 35Q39 40 46 37M29 23L28 20M34 22L32 18"/>
     </g>
    </svg>
    <span id="fstatus" aria-live="polite"></span><div id="fanswers"></div></div>
   <div id="fend" hidden><section aria-labelledby="fresult"><strong id="fresult"></strong>
    <div id="fprize" hidden></div><div id="fgain" hidden></div><p id="ftotal"></p>
    <button id="fback">กลับแผนที่</button></section></div>`
  if(Advanced.active){
   const call=document.createElement('button')
   call.id='fcall';call.textContent='Call Fish';call.onclick=callFish
   panel.append(call)
   el('fback').textContent=el('fexit').ariaLabel='กลับ Advanced'
  }
  el('fscore').prepend(fishIcon(),' ')
  document.body.append(panel);panel.showModal()
  window.addEventListener('resize',drawLine)
  boat=el('fboat');line=el('fline');answers=el('fanswers')
  jerkStart=null;swing=0
  captain=boat.querySelector('.fisher')
  rod=boat.querySelector('.frod')
  hand=boat.querySelector('.bladeHand')
  el('fexit').onclick=el('fback').onclick=close
  panel.oncancel=e=>{e.preventDefault();close()}
  fish=[];phase='swim';clock=0;spawnAt=fishSpawnTickSeconds*1000
  for(let i=0;i<fishMaxCount;i++)spawn(demo?['small','medium','large'][i]:roll())
  emptyAt=fish.length?null:0
  sceneCue(GameSound.fishEntry)
  speak(fish.length?'เจอปลาแล้ว จับปลาให้ได้นะกัปตัน':'ปลาหายไปไหนหมดนะ')
  last=performance.now();step(last)
 }
 return {open,roll}
})()
