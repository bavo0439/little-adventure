// Fishing presentation only. FireMath owns equations, grading and attempts.
const FishingQuiz=(()=>{
 const tuning=FishingConfig.quiz
 let clouds,area,balls,start,last,width,height,diameter,reduced
 function burst(button){
  const ring=document.createElement('i')
  ring.className='fburst'
  ring.style.cssText=button.style.cssText
  area.parentElement.append(ring)
  ring.style.left=area.offsetLeft+'px'
  ring.style.top=area.offsetTop+'px'
  for(let i=0;i<8;i++){
   const drop=document.createElement('i'),a=i*Math.PI/4
   ring.append(drop)
   drop.style.setProperty('--dx',Math.cos(a)*diameter*.9+'px')
   drop.style.setProperty('--dy',Math.sin(a)*diameter*.9+'px')
  }
  ring.animate([{opacity:1},{opacity:0}],{duration:tuning.burstMs}).onfinish=()=>ring.remove()
 }
 function show(q,now,choose){
  clouds=$('fmath');area=$('fanswers')
  reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  if(!reduced)for(const old of area.children)burst(old)
  area.replaceChildren()
  const cloud=document.createElement('span')
  cloud.textContent=q.tokens.join(' ')
  clouds.setAttribute('aria-label',cloud.textContent)
  clouds.replaceChildren(cloud)
  balls=q.choices.map(value=>{
   const button=document.createElement('button')
   button.textContent=value
   button.onclick=()=>choose(button,value)
   area.append(button)
   return {button}
  })
  width=0
  last=start=now
  update(now)
 }
 function layout(){
  width=area.clientWidth;height=area.clientHeight
  diameter=Math.min(width/(balls.length+.65),height*.62,tuning.maxDiameter)
  const speed=Math.max(tuning.minSpeed,diameter*tuning.speedScale)
  balls.forEach((b,i)=>{
   b.x=width*(i+.5)/balls.length
   b.y=diameter/2+Math.random()*(height-diameter)
   b.vx=(i%2?-1:1)*speed*(tuning.horizontalMin+Math.random()*tuning.horizontalSpread)
   b.vy=(Math.random()-.5)*speed*tuning.verticalScale
   b.button.style.width=diameter+'px'
   b.button.style.fontSize=diameter*.44+'px'
  })
 }
 function bound(b){
  const r=diameter/2
  if(b.x<r||b.x>width-r){b.x=Math.max(r,Math.min(width-r,b.x));b.vx*=-1}
  if(b.y<r||b.y>height-r){b.y=Math.max(r,Math.min(height-r,b.y));b.vy*=-1}
 }
 function simulate(dt){
  for(const b of balls){b.x+=b.vx*dt;b.y+=b.vy*dt;bound(b)}
  // Separate touching circles, exchanging only the velocity along the contact normal.
  for(let pass=0;pass<tuning.collisionPasses;pass++){
   let contact=false
   for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
    const a=balls[i],b=balls[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
    if(d>=diameter+2)continue
    contact=true
    const nx=d?dx/d:1,ny=d?dy/d:0,push=(diameter+2-d)/2
    a.x-=push*nx;a.y-=push*ny;b.x+=push*nx;b.y+=push*ny
    const speed=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny
    if(speed>0){
     a.vx-=speed*nx;a.vy-=speed*ny;b.vx+=speed*nx;b.vy+=speed*ny
    }
    bound(a);bound(b)
   }
   if(!contact)break
  }
 }
 function update(now){
  if(width!==area.clientWidth||height!==area.clientHeight)layout()
  const age=now-start,t=age/(fishQuestionSeconds*1000)
  const w=clouds.offsetWidth,screen=area.parentElement.clientWidth
  const right=screen*.975-w
  const boat=$('fboat').offsetWidth
  const left=Math.min(boat*.93,right-screen*.12)
  const behind=Math.max(-w*.45,boat*.37-w*.55)
  const enter=Math.min(1,t/.09)
  const x=behind+(left-behind)*(1-(1-enter)**2)+(right-left)*Math.max(0,(t-.09)/.91)
  clouds.style.opacity=reduced?1:Math.max(0,Math.min(enter,(1-t)/.1))
  clouds.style.transform='translateX('+(reduced?(left+right)/2:x)+'px)'
  let dt=Math.max(0,(now-Math.max(last,start+tuning.motionDelayMs))/1000)
  if(!reduced)while(dt>0){const step=Math.min(1/tuning.simulationHz,dt);simulate(step);dt-=step}
  last=now
  balls.forEach((b,i)=>{
   const rise=reduced?0:Math.max(0,1-Math.max(0,age-tuning.riseDelayMs-i*tuning.riseStaggerMs)/tuning.riseMs)**2
   const y=b.y+(height+diameter-b.y)*rise
   b.button.style.transform='translate('+(b.x-diameter/2)+'px,'+(y-diameter/2)+'px)'
  })
 }
 return {show,update}
})()
