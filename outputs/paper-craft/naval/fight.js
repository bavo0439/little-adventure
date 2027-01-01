function circle(parent,cx,cy,r,fill,opacity=1){return add(parent,'circle',{cx,cy,r,fill,opacity})}
// Project each gun between its existing breech and muzzle anchors.
// Each pair of sprites has identical transparent bounds. Anchors use scene coordinates.
const mounts=[
  {side:'left',box:[-15,565,480,270],socket:[178,660],mouth:[331,623],hit:[225,661]},
  {side:'center',box:[501,499,598,336],socket:[800,631],mouth:[800,551],hit:[800,613]},
  {side:'right',box:[1055,498,600,338],socket:[1431,594],mouth:[1209,577],hit:[1280,605]}
]
const sockets=mounts.map(m=>m.socket)
// Keep each sprite in the same SVG coordinate system as its fuse and targets.
// Only the recoiling gun moves. Load its wreck sprite on destruction.
const gunLayer=document.getElementById('cannonLayer')
for(const m of mounts){
  const [x,y,width,height]=m.box
  m.group=add(gunLayer,'g',{})
  add(m.group,'ellipse',{cx:x+width/2,cy:y+height*.92,rx:width*.31,ry:15,fill:'url(#gunShadow)'})
  m.sprite=add(m.group,'image',{x,y,width,height,preserveAspectRatio:'none'})
}
function setGunImage(m,broken){
  if(m.broken===broken)return
  m.broken=broken
  m.sprite.setAttribute('href','cannon-'+m.side+'-'+(broken?'broken':'normal')+'.png')
  if(broken)m.group.setAttribute('transform','translate(0 0)')
}
const {reachMs,burnMs}=NavalConfig
function cannonball(parent,x,y,r){
  return add(parent,'use',{href:'#ball',transform:'translate('+x+' '+y+') scale('+(r/224)+')','pointer-events':'none'})
}
function tapHint(root){
  const hint=add(root,'g',{transform:'translate(139 23)'})
  const ring=add(hint,'circle',{r:10,fill:'none',stroke:'#fff3ae','stroke-width':4})
  add(ring,'animate',{attributeName:'r',values:'7;7;31;31',dur:'1.35s',repeatCount:'indefinite'})
  add(ring,'animate',{attributeName:'opacity',values:'0;1;0;0',dur:'1.35s',repeatCount:'indefinite'})
  const hand=add(hint,'g',{})
  add(hand,'animateTransform',{attributeName:'transform',type:'translate',values:'12 15;0 0;12 15;12 15',dur:'1.35s',repeatCount:'indefinite'})
  add(hand,'path',{d:'M16 52L-6 31Q-10 22 0 23L10 29 -4 6Q-9 -3 1 -5Q5 -5 9 1L20 16Q23 8 31 13Q36 7 43 14Q51 11 56 22L60 36Q62 47 54 56L49 62 22 64Z',fill:'#fff4d8',stroke:'#50281d','stroke-width':4,'stroke-linejoin':'round'})
  rect(hand,17,55,38,14,'#ffbb39',5).setAttribute('stroke','#50281d')
}
function fuseView(c,ui){
  if(c.phase==='flight')return
  const [x,y]=sockets[c.i],sign=c.i===2?-1:1
  const ready=c.phase==='loaded', burning=c.phase==='burn'
  const group=ready?button(ui,'คบไฟและชนวน '+(c.i+1),()=>ignite(c)):add(ui,'g',{'pointer-events':'none'})
  const root=add(group,'g',{transform:'translate('+x+' '+y+') scale('+sign+' 1)'})
  const torch=add(root,'g',{})
  if(ready||burning){
    const handle=add(torch,'g',{transform:'rotate(-23)'})
    if(ready){
      const light=add(handle,'g',{})
      add(light,'rect',{x:-23,y:-40,width:46,height:204,rx:23,fill:'#ffcb39'})
      circle(light,0,-24,48,'url(#flare)')
      add(light,'animate',{attributeName:'opacity',values:'.24;.86;.24',dur:'1s',repeatCount:'indefinite'})
    }
    add(handle,'use',{href:'#stick',transform:'scale(.19)','pointer-events':'none'})
    add(torch,'use',{href:'#flame',transform:'scale(.19)','pointer-events':'none'})
    rect(handle,-26,-8,52,171,'transparent')
    rect(torch,-30,-78,60,92,'transparent')
  }
  const rope=add(root,'g',{'stroke-linecap':'round',fill:'none'})
  const lines=[['transparent',54],['#ffca45',25],['#44271d',15],['#d69756',11],['#ffe1a0',10]].map(([stroke,width])=>add(rope,'path',{stroke,'stroke-width':width}))
  lines[4].setAttribute('stroke-linecap','butt')
  lines[4].setAttribute('stroke-dasharray','5 4')
  const fringe=add(rope,'g',{})
  for(const [d,color] of [
    ['M-1 -4 Q4 -10 10 -10','#fff0bf'],
    ['M0 -2 Q5 -3 15 -5','#edb471'],
    ['M0 1 Q6 0 13 4','#ffe6ab'],
    ['M-1 4 Q5 6 7 11','#df9c5a']
  ]){
    add(fringe,'path',{d,stroke:'#532d20','stroke-width':6})
    add(fringe,'path',{d,stroke:color,'stroke-width':3})
  }
  if(ready)tapHint(root)
  const spark=add(root,'g',{})
  circle(spark,0,0,43,'url(#flare)')
  add(spark,'use',{href:'#flame',transform:'scale(.096)','pointer-events':'none'})
  c.animateFuse=now=>{

    const elapsed=burning?Math.max(0,now-c.lit):0
    const reach=Math.min(1,elapsed/reachMs)
    const u=1-Math.max(0,Math.min(1,(elapsed-reachMs)/burnMs))
    // Half the original curve, including the loose strands. Move the torch
    // towards the fuse so it can reach the flame without stretching.
    const cx=11+5*reach,cy=-47.5+6*reach
    const ex=39+11*reach,ey=-39+10*reach
    const point=t=>[2*t*(1-t)*cx+t*t*ex,2*t*(1-t)*cy+t*t*ey]
    const [px,py]=point(u)
    const t=Math.min(u,.8)
    const [endX,endY]=point(t)
    for(const line of lines)line.setAttribute('d','M0 0 Q'+cx*t+' '+cy*t+' '+endX+' '+endY)
    fringe.setAttribute('transform','translate('+endX+' '+endY+') scale('+Math.max(0,(u-.8)*5)+')')
    lines[1].setAttribute('opacity',ready ? .7 : 0)
    if(ready)add(lines[1],'animate',{attributeName:'opacity',values:'.25;1;.25',dur:'1s',repeatCount:'indefinite'})
    // Pivot about the grip, hold at contact, then lift away while the fuse burns.
    const lift=Math.min(1,Math.max(0,(elapsed-reachMs-70)/310))
    const angle=-30*reach*(1-lift)
    torch.setAttribute('transform','translate(108 -53) rotate('+angle+' 54 132)')
    const fade=Math.max(0,Math.min(1,(elapsed-reachMs-500)/300))
    torch.setAttribute('opacity',1-fade)
    spark.setAttribute('transform','translate('+px+' '+py+')')
    spark.setAttribute('opacity',reach===1?1:0)
  }
  c.animateFuse(battleTime())
}
function add(parent,name,attrs){
  const node=document.createElementNS('http://www.w3.org/2000/svg',name)
  for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,value)
  parent.append(node)
  return node
}
// On the stationary mobile ship the smoke stays above the deck and below
// the HUD. Match the drift keyframes on the combat canvas.
const smokeGuns=new Map()
const staticHull=window.matchMedia?.('(pointer:coarse), (max-width:960px)')
const motion=window.matchMedia?.('(prefers-reduced-motion:no-preference)')
function paintSmoke(now){
  const useCanvas=staticHull.matches&&motion.matches
  for(const [id,gun] of smokeGuns){
    if(gun.visible!==useCanvas){
      gun.group.style.display=useCanvas?'none':''
      gun.visible=useCanvas
    }
    if(!useCanvas)continue
    const [x,y]=targets[id],scale=1.35*.71
    for(let i=0;i<3;i++){
      const u=((Math.max(0,now-gun.start)+i*870+gun.n*310)%2600)/2600
      const k=.55+1.05*u
      disk(x+16*u*scale,y+6-(96*u+20*k)*scale,(12+i*2)*k*scale,
        i===1?'#837570':'#3c3437',.68*Math.min(u/.22,(1-u)/.78))
    }
  }
  ink.globalAlpha=1
}
function gun(side,n,x,y){
  const navy=side==='navy'
  const label=(navy?'ปืนราชนาวี ':'ปืนโจรสลัด ')+n
  const parent=document.getElementById(navy?'fleet':'deck')
  const part=add(parent,'g',{id:side+n,role:'img','aria-label':label,
    transform:'translate('+x+' '+y+') scale('+(navy ? .71 : 1)+')'})
  const title=add(part,'title',{})
  function setDamage(value){
    if(navy&&staticHull){
      const id=side+n
      if(!value){smokeGuns.delete(id);smoke.style.display=''}
      else if(staticHull.matches&&motion.matches&&!smokeGuns.has(id))smokeGuns.set(id,{group:smoke,n,start:battleTime()})
    }
    part.setAttribute('data-hit',value)
    if(!navy)setGunImage(mounts[n-1],value)
    title.textContent=label+(value?' · เสียหาย':' · พร้อมยิง')
  }

  if(navy) navyBarrels[side+n]=add(part,'use',{class:'ready',href:'#navy'})
  const hit=add(part,'g',{class:'hit','pointer-events':'none'})
  const size=80
  if(navy)add(hit,'image',{href:'c-'+side+'-hit.svg',x:-size/2,y:navy?-38:-size*.6,width:size,height:size})
  const smoke=add(hit,'g',{})
  for(let i=0;i<3;i++){
    const puff=add(smoke,'circle',{class:'smoke',cx:0,cy:-20,r:12+i*2,fill:i===1?'#837570':'#3c3437',opacity:0})
    puff.style.animationDelay=-(i*.87+n*.31)+'s'
  }
  add(part,'rect',{x:navy?-62:-119,y:navy?-54:-75,width:navy?124:238,height:navy?115:226,fill:'transparent'})
  guns[side+n]=setDamage
  setDamage(false)
}
const guns={},navyBarrels={}
const navyPositions=[[502,522],[621,529],[742,533],[862,533],[982,530],[1100,522]]
const piratePositions=mounts.map(m=>m.hit)
const mouths=mounts.map(m=>m.mouth)
const targets={}
navyPositions.forEach(([x,y],i)=>{
  gun('navy',i+1,x,y)
  targets['navy'+(i+1)]=[x*1.35-280,y*1.35-429]
})
piratePositions.forEach(([x,y],i)=>{
  gun('pirate',i+1,x,y)
  targets['pirate'+(i+1)]=[x,y]
})
const flight=NavalConfig.flightMs
// One transparent layer follows the SVG viewBox, including its letterboxing.
const surface=document.createElement('canvas')
surface.style.cssText='position:fixed;inset:0;margin:auto;width:min(100vw,177.77778vh);width:min(100vw,177.77778dvh);height:auto;pointer-events:none;display:none'
document.body.append(surface)
const ink=surface.getContext('2d')
let ballImage=document.getElementById('ball')
let viewScale
function resizeClash(){
  viewScale=Math.min(innerWidth/1600,innerHeight/900)*devicePixelRatio
}
window.addEventListener?.('resize',resizeClash)
window.addEventListener?.('pageshow',resizeClash)
let dirty=false
function beginEffects(){
  if(!events.length&&!smokeGuns.size&&sinkAt===null){
    if(dirty)surface.style.display='none'
    dirty=false
    return
  }
  const scale=viewScale
  const w=Math.round(1600*scale),h=Math.round(900*scale)
  if(surface.width!==w||surface.height!==h){
    sprites.clear()
    labels.clear()
    surface.width=w
    surface.height=h
    ink.setTransform(w/1600,0,0,h/900,0,0)
  }
  if(!dirty)surface.style.display='block'
  dirty=true
  ink.clearRect(0,0,1600,900)
}
// All shots share the same particle geometry.
const rays=Array.from({length:15},(_,i)=>[Math.cos(i*2.4),Math.sin(i*2.4)])
const flashPoints=Array.from({length:24},(_,i)=>{
  const a=i*Math.PI/12,r=i%2?23:65+12*Math.cos(i*4)
  return [r*Math.cos(a),r*Math.sin(a)]
})
// Normal and smaller damage bursts can overlap. Keep one buffer per resolution
// so alternating sizes never reallocate the same backing store each frame.
const sprites=new Map()
function burstFrame(t,size){
  const scale=Math.max(1,Math.ceil(surface.width/1600*size))
  let frame=sprites.get(scale)
  if(!frame){
    const sprite=document.createElement('canvas')
    sprite.width=320*scale
    sprite.height=400*scale
    const pen=sprite.getContext('2d')
    pen.setTransform(scale,0,0,scale,160*scale,160*scale)
    frame={sprite,pen,time:-1}
    sprites.set(scale,frame)
  }
  if(frame.time!==t){
    frame.pen.clearRect(-160,-160,320,400)
    paintBurst(frame.pen,t)
    frame.time=t
  }
  return frame.sprite
}
function burst(point,t,size=1,direct=false){
  if(t>1)return
  // Return fire has a different clock from the volley. Draw it in place,
  // leaving the shared volley texture intact.
  if(direct){
    ink.save()
    ink.translate(...point)
    ink.scale(size,size)
    paintBurst(ink,t)
    ink.restore()
    return
  }
  ink.drawImage(burstFrame(t,size),point[0]-160*size,point[1]-160*size,320*size,400*size)
}
function flare(ctx,r){
  const glow=ctx.createRadialGradient(0,0,0,0,0,r)
  glow.addColorStop(0,'#fffde2')
  glow.addColorStop(.35,'#ffd348')
  glow.addColorStop(.67,'rgba(255,113,41,.8)')
  glow.addColorStop(1,'rgba(255,89,16,0)')
  return glow
}
function paintBurst(ctx,t){
  const spread=Math.sqrt(t)
  ctx.globalAlpha=.78*(1-t)
  for(let i=0;i<10;i++){
    const [x,y]=rays[i]
    ctx.fillStyle=i%2?'#473c39':'#73665d'
    ctx.beginPath()
    ctx.arc(x*47*spread+15*t,y*34*spread-56*t,(14+i%4*4)*spread+9,0,2*Math.PI)
    ctx.fill()
  }
  if(t<.42){
    const r=65+50*spread,k=.6+spread
    ctx.globalAlpha=1-t/.42
    ctx.fillStyle=flare(ctx,r)
    ctx.fillRect(-r,-r,2*r,2*r)
    ctx.beginPath()
    for(const [x,y] of flashPoints)ctx.lineTo(x*k,y*k)
    ctx.closePath()
    ctx.fillStyle='#fff9b0'
    ctx.fill()
    ctx.strokeStyle='#ff9924'
    ctx.lineWidth=5
    ctx.miterLimit=4
    ctx.stroke()
  }
  ctx.globalAlpha=1-t
  ctx.lineCap='round'
  // Once the sparks have separated, paths of the same style can share a stroke.
  if(spread>.65){
    for(let j=0;j<3;j++){
      ctx.beginPath()
      for(let i=j;i<15;i+=3){
        const [dx,dy]=rays[i],d=(56+i%5*17)*spread
        const x=dx*d,y=dy*d+72*t*t
        ctx.moveTo(x,y)
        ctx.lineTo(x-14*dx,y-14*dy)
      }
      ctx.strokeStyle=j===0?'#35202a':'#ffbb32'
      ctx.lineWidth=j+3
      ctx.stroke()
    }
    return
  }
  for(let i=0;i<15;i++){
    const [dx,dy]=rays[i],d=(56+i%5*17)*spread
    const x=dx*d,y=dy*d+72*t*t
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.lineTo(x-14*dx,y-14*dy)
    ctx.strokeStyle=i%3===0?'#35202a':'#ffbb32'
    ctx.lineWidth=i%3+3
    ctx.stroke()
  }
}
// Recoil only offsets the artwork. Projectiles keep their original anchors.
function paintRecoil(now){
  const kicks={}
  for(const e of events){
    const age=now-e.start
    if(!e.from||age<0||age>=460)continue
    const u=(age-75)/385
    kicks[e.from]=age<75?1-(1-age/75)**3:1-u*u*(3-2*u)
  }
  mounts.forEach((m,i)=>{
    const kick=kicks['pirate'+(i+1)]||0
    if(m.broken||(m.kick||0)===kick)return
    m.kick=kick
    const dx=(m.socket[0]-m.mouth[0])*.066*kick
    const dy=(m.side==='center'?12:6)*kick
    m.group.setAttribute('transform','translate('+dx+' '+dy+')')
  })
  for(const [id,barrel] of Object.entries(navyBarrels)){
    const kick=kicks[id]||0
    if((barrel.kick||0)===kick)continue
    barrel.kick=kick
    barrel.setAttribute('transform','translate(0 '+(-3*kick)+') scale('+(1-.16*kick)+')')
  }
}
const outerFlame=new Path2D('M-9 0Q4-32 45-28L34-15L91 0L42 11L55 23Q9 30-9 0')
const innerFlame=new Path2D('M-10 0Q8-24 34-12L24-7L67 0L24 7L37 14Q4 21-10 0')
function disk(x,y,r,color,alpha=1){
  ink.globalAlpha=alpha
  ink.fillStyle=color
  ink.beginPath()
  ink.arc(x,y,r,0,2*Math.PI)
  ink.fill()
}
function muzzleBlast(e,t,point){
  if(t>=980)return
  const source=e.from
  const pirate=source.startsWith('pirate')
  const index=Number(source.slice(-1))-1
  const m=pirate?mounts[index]:null
  const dx=pirate?(m.mouth[0]-m.socket[0])/200:0
  const dy=pirate?-1:.45
  const size=pirate?[.86,1,1.13][index]:.64
  ink.save()
  ink.translate(...point)
  ink.scale(size,size)
  const u=t/980,spread=1-(1-u)**3
  for(let i=0;i<8;i++){
    const d=spread*(36+i*6)
    disk(dx*d+rays[i][0]*spread*38+24*u,dy*d+rays[i][1]*spread*23-86*u*u,
      7+(17+i%3*6)*spread,['#fff6df','#b9b5ae','#e4dfd4'][i%3],.68*(1-u)**1.45)
  }
  if(t<175){
    const glow=1-t/175,r=82+25*(1-glow),k=1.12-.55*(1-glow)
    disk(0,0,r,flare(ink,r),glow)
    ink.rotate(Math.atan2(dy,dx))
    ink.scale(k,k)
    ink.fillStyle='#ffad31'
    ink.fill(outerFlame)
    ink.fillStyle='#fffbd5'
    ink.fill(innerFlame)
  }
  ink.restore()
}
function fire(e,t){
  const {from,to}=e
  const outbound=from.startsWith('pirate')
  const a=outbound?mouths[Number(from.slice(-1))-1]:targets[from]
  const b=targets[to]
  if(t>=flight){burst(b,(t-flight)/NavalConfig.impactMs,1,!outbound);return}
  muzzleBlast(e,t,a)
  const u=t/flight
  function position(p){
    return [a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p-4*76*p*(1-p)]
  }
  const [x,y]=position(u)
  const caliber=outbound?[1,1.5,2][Number(from.slice(-1))-1]:1
  const r=outbound?(24-10*u)*caliber:14+10*u
  for(let i=14;i>0;i--){
    const p=u-i*.012
    if(p<0)continue
    const [tx,ty]=position(p)
    disk(tx,ty,r*(1-i/16),'#ffcd6a',.62*(1-i/15))
  }
  disk(x,y,r+2,'#fff1be')
  const half=256*r/224
  ink.drawImage(ballImage,x-half,y-half,2*half,2*half)
}

const ui=document.querySelector('#ui')
const types={small:small_royal_navy,medium:medium_royal_navy,large:large_royal_navy}
const navalParams=new URLSearchParams(location.search)
const shipKey=navalParams.get('ship')
const type=Object.prototype.hasOwnProperty.call(types,shipKey)?types[shipKey]:medium_royal_navy
const voyage=navalParams.get('voyage')==='1'
function voyageHp(){
  if(window.frameElement?.remainingHp)return window.frameElement.remainingHp
  if(voyage){
    try{return JSON.parse(new URLSearchParams(location.hash.slice(1)).get('hp'))}catch{return null}
  }
}
const practice=navalParams.get('advanced')==='1'&&!voyage
const remainingHp=practice?null:voyageHp()
function remainingFlees(){
  if(practice)return null
  if(typeof window.frameElement?.fleesLeft==='number')return Math.max(0,Math.floor(window.frameElement.fleesLeft))
  if(typeof window.frameElement?.canFlee==='boolean')return window.frameElement.canFlee?null:0
  if(!voyage)return null
  const raw=new URLSearchParams(location.hash.slice(1)).get('flee')
  if(raw===null)return 2
  const n=Number(raw)
  return Number.isInteger(n)&&n>=0?n:2
}
const fleesLeft=remainingFlees()
const allowFlee=fleesLeft!==0
function restoredHp(value,max,min=0){
  return Number.isInteger(value)&&value>=min&&value<=max?value:max
}
let hp=restoredHp(remainingHp?.navy,type.hp,1),ended=false,audio
let storageError=false
const maxCannonHp=navalCannons.map(spec=>spec.hp)
let savedCannonHp=maxCannonHp.slice()
let previouslyBroken=[]
try{
  if(!practice){
    previouslyBroken=CannonStatus.read()
    savedCannonHp=CannonStatus.readHp?CannonStatus.readHp(maxCannonHp):maxCannonHp.map((m,i)=>previouslyBroken.includes(mounts[i].side)?0:m)
  }
}catch{storageError=true}
const cannons=navalCannons.map((spec,i)=>{
  const current=previouslyBroken.includes(mounts[i].side)?0:
    Number.isInteger(remainingHp?.cannons?.[i])?restoredHp(remainingHp.cannons[i],spec.hp):savedCannonHp[i]
  const broken=current===0
  if(broken)guns['pirate'+(i+1)](true)
  return {...spec,max:spec.hp,i,hp:current,phase:broken?'dead':'quiz',
    q:broken?null:navalQuestion(spec.level),miss:null}
})
const brokenSides=()=>cannons.filter(c=>!c.hp).map(c=>mounts[c.i].side)
ended=cannons.every(c=>!c.hp)
let resultPlayed=ended
function resolveSound(){
  try{if(window.frameElement?.navalSound)return window.frameElement.navalSound}catch{}
  if(typeof GameSound!=='undefined')return GameSound
  return null
}
function playSfx(fn){
  const s=resolveSound()
  if(!s)return
  try{fn(s)}catch{}
}
function finishBattle(saveHp=false){
  if(ended)return
  ended=true
  stopTimedSounds()
  try{
    if(!practice){
      if(saveHp&&CannonStatus.recordHp)CannonStatus.recordHp(cannons.map(c=>c.hp),maxCannonHp)
      else CannonStatus.record(brokenSides())
    }
  }catch{storageError=true}
}
const events=[]
// Keep synthesized feedback for wrong answers and as a fallback while decoding.
const cannonSounds=new Map()
const soundBank=[[],[]],soundIndex=[0,0]
const soundRate=44100
function prepareSounds(){
  prepareSinkingSound()
  if(soundBank[1].length||!window.AudioContext)return
  if(typeof loadCannonSounds==='function'){
    const ctx=resolveSound()?.context?.()||audio
    if(ctx?.decodeAudioData)loadCannonSounds(ctx,cannonSounds)
  }
  for(const big of [0,1]){
    const len=big ? .95 : .32
    for(let variant=0;variant<(big?3:1);variant++){
      const data=new Float32Array(Math.floor(soundRate*len))
      let noise=0
      for(let i=0;i<data.length;i++){
        const t=i/data.length
        noise=.84*noise+.16*(Math.random()*2-1)
        data[i]=(noise+.25*Math.sin(6.28*len*t*(big?105-45*t:200-90*t)))*Math.exp(-5*t)
      }
      soundBank[big].push({data})
    }
  }
}
function boom(big,cue){
  playCannonSound(cue,ctx=>fallbackBoom(ctx,big))
}
function playCannonSound(cue,fallback){
  const shared=resolveSound()
  const ctx=shared?.context?.()||audio
  if(!ctx)return false
  const buffer=cannonSounds.get(cue)||fallback?.(ctx)
  if(!buffer)return false
  const src=ctx.createBufferSource()
  src.buffer=buffer
  src.connect(shared?.output?.()||ctx.destination)
  src.start()
  return true
}
function fallbackBoom(ctx,big){
  const index=big?1:0,bank=soundBank[index]
  const sample=bank[soundIndex[index]++%bank.length]
  if(!sample.buffer||sample.ctx!==ctx){
    if(!sample.data)return
    sample.buffer=ctx.createBuffer(1,sample.data.length,soundRate)
    sample.buffer.getChannelData(0).set(sample.data)
    sample.ctx=ctx
  }
  return sample.buffer
}
function rect(g,x,y,width,height,fill,rx=14){
  return add(g,'rect',{x,y,width,height,fill,rx})
}
function textAt(g,x,y,s,size=38,color='#fff'){
  const el=add(g,'text',{x,y,fill:color,'font-family':'Tahoma, system-ui','font-weight':800,'font-size':size,'text-anchor':'middle','dominant-baseline':'central',stroke:'#201b25','stroke-width':4,'paint-order':'stroke'})
  el.textContent=s
  return el
}
function button(g,label,fn){
  const b=add(g,'g',{role:'button',tabindex:0,'aria-label':label})
  b.onclick=()=>{
    if(window.AudioContext){try{audio=audio||new window.AudioContext();audio.resume()}catch{audio=null}}
    fn()
  }
  b.onkeydown=e=>{if(!e.repeat&&['Enter',' '].includes(e.key)){e.preventDefault();b.onclick()}}
  return b
}
function bar(x,y,width,value,max,ui){
  rect(ui,x-width/2,y,width,35,'#241c20')
  if(value)rect(ui,x-width/2+4,y+4,(width-8)*value/max,27,value>max*.5?'#35bc68':value>max*.2?'#ffaf32':'#ea4943')
  textAt(ui,x,y+16,value+' / '+max,22)
}
function leaveClash(){
  stopSinkingSound()
  if(navalParams.get('advanced')==='1')location.replace('../index.html'+location.search)
  else location.replace('../index.html?advanced=1&miniGames=1')
}
function flee(){
  if(ended||!allowFlee)return
  stopSinkingSound()
  finishBattle()
  const scene=window.frameElement
  const remaining={navy:hp,cannons:cannons.map(c=>c.hp)}
  if(!scene?.settle){
    if(!voyage)return leaveClash()
    if(window.parent===window)return location.replace('../index.html')
    window.parent.postMessage({type:'naval-retreat',...remaining},location.protocol==='file:'||location.origin==='null'?'*':location.origin)
    return
  }
  voyageResult=scene.settle('flee',remaining)
  scene.leave()
}
let pausedAt=null,pausedDuration=0
function battleTime(){return (pausedAt??performance.now())-pausedDuration}
function confirmFlee(){
  if(ended||!allowFlee||pausedAt!==null)return
  const dialog=document.getElementById('retreat')
  const scene=document.querySelector('#deckLayer')||document.querySelector('svg')
  pausedAt=performance.now()
  stopTimedSounds()
  scene.pauseAnimations()
  dialog.returnValue='resume'
  dialog.onclose=()=>{
    pausedDuration+=performance.now()-pausedAt
    pausedAt=null
    scene.unpauseAnimations()
    if(dialog.returnValue==='flee')flee()
    else resumeTimedSounds()
  }
  dialog.showModal()
}
function fleeButton(){
  const numbered=fleesLeft!==null
  const b=button(ui,numbered?'หนี เหลือ '+fleesLeft+' ครั้ง':'หนี',confirmFlee)
  const w=numbered?296:218
  rect(b,18,14,w,90,'#62351f',24)
  rect(b,21,15,w-6,82,'#ffe6a3',22)
  rect(b,26,20,w-16,72,'#b44729',18)
  const icon=add(b,'g',{transform:'translate(39 24)',fill:'none',stroke:'#fff5cc','stroke-linecap':'round','stroke-linejoin':'round','stroke-width':7})
  circle(icon,28,9,8,'#fff5cc')
  add(icon,'path',{d:'M12 36 19 24 35 22 46 33 56 31 M34 23 42 39 26 44 18 60 M42 39 52 52 67 48'})
  add(icon,'path',{d:'M46 12h19 M61 23h12','stroke-width':4})
  textAt(b,numbered?207:166,55,numbered?'หนี ('+fleesLeft+')':'หนี',numbered?42:46)
}
let voyageResult
function openRepairDialog(scene){
  if(practice||!scene?.repairInfo||typeof CannonRepair==='undefined')return false
  const info=scene.repairInfo()
  if(!info)return false
  return CannonRepair.open({
    info,
    title:hp?'ปืนใหญ่พังหมดแล้ว':'ชนะแล้ว กัปตัน!',
    rewardText:voyageResult||'',
    showBread:!hp,
    maxHp:maxCannonHp,
    onRepair:()=>scene.repairCannons?.(),
    onClose:()=>scene.leave?.()
  })
}
// Keep each cannon's controls in the same paint order, even when its phase changes.
let hud
function draw(){
  if(sinkAt!==null){ui.replaceChildren();return}
  if(!hud||ended||hud.ended!==ended){
    ui.replaceChildren()
    if(!ended){if(allowFlee)fleeButton()}
    else if(!window.frameElement?.settle){
      const back=button(ui,'Back to Mini Games',leaveClash)
      rect(back,18,14,304,72,'#fff2c5',18)
      textAt(back,170,50,'‹ Mini Games',36)
    }
    hud={ended,life:add(ui,'g',{})}
    rect(ui,1457,14,124,64,'#fff2c5',18)
    add(ui,'image',{href:'../art/broken-cannon.svg',x:1466,y:21,width:64,height:50})
    hud.broken=textAt(ui,1553,45,brokenSides().length,34)
    for(const c of cannons)c.view={life:add(ui,'g',{}),quiz:add(ui,'g',{}),action:add(ui,'g',{})}
  }
  if(hud.hp!==hp){
    hud.life.replaceChildren()
    bar(800,20,900,hp,type.hp,hud.life)
    hud.hp=hp
  }
  const broken=brokenSides().length
  if(hud.count!==broken){hud.broken.textContent=broken;hud.count=broken}
  if(storageError&&!hud.error)hud.error=textAt(ui,800,86,'บันทึกสถานะปืนไม่ได้',26)
  for(const c of cannons){
    const i=c.i,x=[195,800,1370][i],y=[719,700,684][i],v=c.view
    if(v.hp!==c.hp){
      v.life.replaceChildren()
      bar(x,850,320,c.hp,c.max,v.life)
      v.hp=c.hp
    }
    if(ended)continue
    if(v.phase===c.phase&&v.question===c.q&&v.miss===c.miss)continue
    v.phase=c.phase
    v.question=c.q
    v.miss=c.miss
    v.action.replaceChildren()
    v.quiz.style.visibility=c.phase==='quiz'?'':'hidden'
    if(c.phase==='quiz'){
      if(!v.choices){
        fuseView(c,v.quiz)
        rect(v.quiz,x-110,y-41,220,82,'#0a1627ac',22)
        v.formula=textAt(v.quiz,x,y,'',49)
        v.choices=c.q.values.map((_,j)=>{
          const a=[435,1060,1541][i],b=486+j*101
          const item=button(v.quiz,'',()=>{if(c.phase==='quiz')answer(c,c.q.values[j])})
          const rim=circle(item,a,b,47,'#f4c669')
          cannonball(item,a,b,43)
          return {item,rim,label:textAt(item,a,b,'',43)}
        })
      }
      v.formula.textContent=c.q.formula
      v.choices.forEach(({item,rim,label},j)=>{
        const value=c.q.values[j],miss=value===c.miss
        label.textContent=value
        item.setAttribute('aria-label',c.q.formula+' = '+value)
        if(miss===item.missed) return
        item.missed=miss
        item.setAttribute('aria-disabled',miss)
        item.setAttribute('tabindex',miss?-1:0)
        item.style.pointerEvents=miss?'none':''
        item.setAttribute('opacity',miss ? .48 : 1)
        rim.setAttribute('fill',miss?'#f13e33':'#f4c669')
      })
    }else if(c.phase==='loaded'||c.phase==='burn'){
      cannonball(v.action,[416,980,1170][i],782,35+i*6)
      fuseView(c,v.action)
    }
  }
  if(ended){
    rect(ui,480,hp?335:225,640,hp?210:320,'#101c30ed',32)
    if(!hp){
      const food=add(ui,'g',{id:'victoryFood',role:'img','aria-label':'อาหาร',
        transform:'translate(728 242) scale(3)',stroke:'#682821','stroke-width':1.6,'stroke-linejoin':'round'})
      food.innerHTML=CurrencyIcons.breadSvgInner()
    }
    textAt(ui,800,396,hp?'ปืนใหญ่พังหมดแล้ว':'ชนะแล้ว กัปตัน!',48)
    if(!resultPlayed){
      resultPlayed=true
      if(hp){
        playSfx(s=>{
          const delay=s.queueMs?s.queueMs('afterImpactMs'):0
          if(delay>0&&s.scheduleCue)s.scheduleCue(delay,()=>{if(ended)s.result?.('defeat')})
          else s.result?.('defeat')
        })
      }else playSfx(s=>s.result?.('victory'))
    }
    if(window.frameElement?.settle){
      const scene=window.frameElement
      if(voyageResult==null)voyageResult=scene.settle(!hp,{cannons:cannons.map(c=>c.hp)})
      if(openRepairDialog(scene))return
      const back=button(ui,'กลับแผนที่',()=>scene.leave())
      rect(back,530,455,540,66,'#bd6326')
      textAt(back,800,487,voyageResult+' · กลับแผนที่',34)
      return
    }
    if(cannons.every(c=>!c.hp)){
      textAt(ui,800,483,'ต้องซ่อมปืนก่อนออกรบอีกครั้ง',32,'#ffe18d')
      return
    }
    const retry=button(ui,'เล่นใหม่',()=>location.reload())
    rect(retry,675,455,250,66,'#bd6326')
    textAt(retry,800,487,'เล่นใหม่',34)
  }
}
function resetQuestion(c){
  c.q=navalQuestion(c.level,c.q.formula)
  c.phase='quiz';c.miss=null
}
function damage(c,amount,blast,cue){
  if(!c.hp)return
  c.hp=Math.max(0,c.hp-amount)
  if(!c.hp){
    stopFuse(c)
    c.phase='dead';c.q=null;c.miss=null;c.animateFuse=null;c.lit=null
    guns['pirate'+(c.i+1)](true)
    if(cannons.every(p=>!p.hp))finishBattle(true)
  }
  const point=piratePositions[c.i]
  events.push({start:battleTime(),point,amount,blast:blast||!c.hp,big:!c.hp})
  if(blast||!c.hp)boom(!c.hp,cue)
}
function answer(c,v){
  if(ended||!c.hp||c.phase!=='quiz'||v===c.miss)return
  if(v===c.q.answer){
    c.phase='loaded'
    if(!playCannonSound('load'))playSfx(s=>s.navalLoad?.())
  }else{
    const second=c.miss!==null
    damage(c,10,second)
    if(!second&&c.hp)playSfx(s=>s.answer?.(false))
    if(c.hp){
      if(second)resetQuestion(c)
      else c.miss=v
    }
  }
  draw()
}
function stopFuse(c){
  c.fuseSource?.stop()
  c.fuseSource=null
}
function stopTimedSounds(){
  for(const c of cannons)stopFuse(c)
  for(const e of events)if(e.flightSource)stopFlight(e)
}
function resumeTimedSounds(){
  if(ended||pausedAt!==null||document.hidden)return
  for(const c of cannons)if(c.phase==='burn'&&!c.fuseSource)playFuse(c)
  for(const e of events)if(e.from&&!e.done&&!e.flightSource)playFlight(e,battleTime()-e.start)
}
function playFuse(c){
  if(!cannonSounds.has('fuse'))return false
  c.fuseSource=timedSound('fuse',battleTime()-c.lit-reachMs,burnMs,SoundMixConfig.navalFuseGain)
  return !!c.fuseSource
}
function stopFlight(e){
  e.flightSource?.stop()
  e.flightSource=null
}
function playFlight(e,elapsed){
  const delay=NavalConfig.flightSoundDelayMs
  e.flightSource=timedSound('flight',elapsed-delay,flight-delay-NavalConfig.flightSoundTailMs)
}
function launch(e){
  events.push(e)
  boom(true,'shot')
  playFlight(e,0)
}
function timedSound(cue,elapsed,duration,level=1){
  const buffer=cannonSounds.get(cue)
  if(!buffer||elapsed>=duration||document.hidden)return null
  const shared=resolveSound()
  const ctx=shared?.context?.()||audio
  if(!ctx)return null
  const source=ctx.createBufferSource()
  source.buffer=buffer
  source.playbackRate.value=buffer.duration*1000/duration
  const gain=ctx.createGain()
  gain.gain.value=level
  source.connect(gain)
  gain.connect(shared?.output?.()||ctx.destination)
  source.start(ctx.currentTime+Math.max(0,-elapsed)/1000,Math.max(0,elapsed)*buffer.duration/duration)
  return source
}
function ignite(c){
  if(ended||!c.hp||c.phase!=='loaded')return
  c.phase='burn'
  c.lit=battleTime()
  if(!playFuse(c))playSfx(s=>s.navalFuse?.())
  draw()
}
let nextShot=Infinity
function returnFire(now){
  if(ended||now<nextShot)return
  const alive=cannons.filter(c=>c.hp>0)
  const c=alive[randomInt(0,alive.length-1)]
  const from='navy'+randomInt(1,6)
  guns[from](false)
  launch({start:now,from,to:'pirate'+(c.i+1),c})
  nextShot=now+navalShotSeconds*1000
}
// Damage text moves every frame, but its glyphs and outline do not change.
const labels=new Map()
function damageLabel(amount){
  if(labels.has(amount))return labels.get(amount)
  const scale=Math.ceil(surface.width/1600)
  const image=document.createElement('canvas')
  image.width=192*scale
  image.height=80*scale
  const ctx=image.getContext('2d')
  ctx.scale(scale,scale)
  ctx.font='800 54px Tahoma, system-ui'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.strokeStyle='#201b25'
  ctx.lineWidth=4
  ctx.fillStyle='#ffe27a'
  ctx.strokeText('−'+amount,96,40)
  ctx.fillText('−'+amount,96,40)
  labels.set(amount,image)
  return image
}
let sinkAt=null,wreckVisible=false
function paintWreck(p){
  const clamp=v=>Math.min(1,Math.max(0,v))
  const ease=v=>v*v*(3-2*v)
  const zoom=ease(clamp(p*4)),fall=ease(clamp((p-.18)/.77))
  const scale=2.7-1.43*zoom
  const tilt=fall*.32,depth=410+fall*460
  const hull=document.getElementById('sinkingHull')
  hull.setAttribute('transform',`translate(800 ${depth}) rotate(${tilt*180/Math.PI}) scale(${scale}) translate(-400 -313)`)
  // Project each fire onto the moving deck, keeping smoke and sparks upright.
  ink.save()
  for(let i=0;i<13;i++){
    const x=(i-6)*34,y=-49+Math.sin(i*4)*9
    const a=800+scale*(x*Math.cos(tilt)-y*Math.sin(tilt))
    const b=depth+scale*(x*Math.sin(tilt)+y*Math.cos(tilt))
    const age=p*10-(i*7%13)*.105
    if(age<0)continue
    const heat=clamp(age*3)*clamp((415-b)/48)
    if(heat>0){
      for(let j=0;j<6;j++){
        const u=(age*.52+j/6)%1
        disk(a+u*83+12*Math.sin(i+u*7),b-u*235*heat,scale*(7+u*27),j%2?'#453942':'#78645e',heat*.65*(1-u))
      }
      ink.save()
      ink.translate(a,b)
      ink.scale(scale*heat,scale*heat)
      ink.globalAlpha=.72
      ink.fillStyle=flare(ink,64)
      ink.fillRect(-64,-84,128,128)
      ink.globalAlpha=1
      const flicker=age*13+i
      ink.scale(1.24+.15*Math.sin(flicker),1+.38*Math.sin(i*7+age*4))
      for(const color of ['#b7371b','#ff7917','#ffce36','#fff5ae']){
        ink.fillStyle=color
        ink.beginPath()
        ink.moveTo(-18,0)
        ink.bezierCurveTo(-29,-15,-17,-29,-19,-38)
        ink.bezierCurveTo(-12,-33,-9,-24,-8,-22)
        ink.bezierCurveTo(2,-41,-15,-51,17*Math.sin(flicker),-65-16*Math.cos(flicker))
        ink.bezierCurveTo(1,-46,15,-40,13,-24)
        ink.bezierCurveTo(18,-27,20,-32,20,-37)
        ink.bezierCurveTo(21,-21,30,-14,17,0)
        ink.bezierCurveTo(9,12,-9,12,-18,0)
        ink.fill()
        ink.scale(.78,.76)
      }
      ink.restore()
      const ember=(age*1.7+i*.3)%1
      disk(a+45*ember,b-145*ember,3,'#ffe566',heat*(1-ember))
    }
    if(i%3===0&&age<1)burst([a,b],age,1.8,true)
  }
  // Breaking foam narrows around the last exposed mast.
  for(let i=0;i<54;i++){
    const u=i/53,phase=p*46+i*2.4
    const x=800-100*fall+(u-.5)*scale*485*(1-fall*.78)
    const y=410+6*Math.sin(phase)+6*Math.cos(i)
    ink.save()
    ink.translate(x,y)
    ink.scale(1,.24)
    disk(0,0,scale*(8+6*Math.cos(phase)),i%3?'#e1fafa':'#65c7d0',clamp((1-p)*8))
    ink.restore()
  }
  ink.restore()
}
let sinkingSound=null,sinkingPrepared=false
function prepareSinkingSound(){
  if(sinkingPrepared)return
  sinkingPrepared=true
  playSfx(s=>s.preload?.('navySinking',true))
}
function stopSinkingSound(){
  sinkingSound?.stop?.()
  sinkingSound=null
}
function syncSinkingSound(now){
  if(sinkAt===null||!wreckVisible||document.hidden||pausedAt!==null){
    stopSinkingSound()
    return
  }
  const elapsedSec=Math.max(0,(now-sinkAt)/1000)
  if(elapsedSec>=NavalConfig.sinkingMs/1000-.15){
    stopSinkingSound()
    return
  }
  if(!sinkingSound){
    sinkingSound=resolveSound()?.playClip?.('navySinking',elapsedSec)||null
  }
}
document.addEventListener?.('visibilitychange',()=>{
  if(document.hidden)stopTimedSounds()
  else resumeTimedSounds()
  if(document.hidden)stopSinkingSound()
  else if(sinkAt!==null&&wreckVisible)syncSinkingSound(battleTime())
})
window.addEventListener?.('pagehide',stopSinkingSound)
window.addEventListener?.('pagehide',stopTimedSounds)
function update(now){
  if(pausedAt!==null){requestAnimationFrame(update);return}
  now-=pausedDuration
  let redraw=false,warmed=false
  if(sinkAt!==null&&now>=sinkAt){
    const p=(now-sinkAt)/NavalConfig.sinkingMs
    if(!wreckVisible){
      wreckVisible=true
      events.length=0
      smokeGuns.clear()
      paintRecoil(now)
      document.getElementById('battleDistance').style.display='none'
      document.getElementById('fleet').style.display='none'
      document.querySelector('.hullWash').style.display='none'
      document.getElementById('washStrip').style.display='none'
      document.getElementById('wreck').setAttribute('display','inline')
      syncSinkingSound(now)
    }
    beginEffects()
    paintWreck(Math.min(p,1))
    if(p>=1){
      stopSinkingSound()
      sinkAt=null
      surface.style.display='none'
      draw()
    }else requestAnimationFrame(update)
    return
  }
  if(paintWash&&staticHull.matches&&motion.matches)paintWash(now)
  returnFire(now)
  for(const c of cannons){
    if(!ended&&c.hp&&c.phase==='burn')c.animateFuse(now)
    if(!ended&&c.hp&&c.phase==='burn'&&now-c.lit>=reachMs+burnMs){
      stopFuse(c)
      const target='navy'+randomInt(1,6)
      launch({start:now,from:'pirate'+(c.i+1),to:target,c})
      c.phase='flight'
      redraw=true
    }
  }
  if(events.length)paintRecoil(now)
  beginEffects()
  if(smokeGuns.size)paintSmoke(now)
  for(let j=events.length-1;j>=0;j--){
    const e=events[j],t=now-e.start
    if(t<0)continue
    if(t>(e.from?flight:0)+1150&&(!e.from||e.done)){
      events.splice(j,1);continue
    }
    if(e.from){
      // Stagger first-use allocations between recoil and impact, never during a blast.
      if(!warmed&&!e.warm&&t>=500&&t<flight&&!events.some(other=>other.done)){
        const outgoing=e.from.startsWith('pirate')
        damageLabel(outgoing?e.c.damage:type.damage)
        if(!sprites.size)burstFrame(0,1)
        warmed=e.warm=true
      }
      fire(e,t)
      if(t>=flight&&!e.done){
        e.done=true
        stopFlight(e)
        if(ended)continue
        const point=targets[e.to]
        if(e.from.startsWith('pirate')){
          if(e.c.hp)resetQuestion(e.c)
          hp=Math.max(0,hp-e.c.damage)
          guns[e.to](true)
          if(!hp){
            finishBattle(true)
            prepareSinkingSound()
            sinkAt=now+NavalConfig.impactMs
          }
          events.push({start:now,point,amount:e.c.damage})
          boom(true,'impact')
        }else damage(e.c,type.damage,true,'impact')
        redraw=true
      }
    }else{
      const [x,y]=e.point
      if(e.blast)burst(e.point,t/1050,e.big?2:.72,true)
      const label=damageLabel(e.amount)
      ink.save()
      ink.globalAlpha=Math.min(1,(1150-t)/400)
      ink.drawImage(label,x-96,y-90-t*.115,192,80)
      ink.restore()
    }
  }
  if(redraw)draw()
  requestAnimationFrame(update)
}
// Rasterize each wash motif once. Keep the SVG anchors, CSS keyframes,
// phase delays and reduced-motion rules on a single narrow canvas.
function cacheWash(){
  const wash=document.querySelector('.hullWash')
  if(!wash?.querySelectorAll||!window.CSS?.supports('will-change','transform'))return
  if(!staticHull?.matches||!wash.getAnimations||!window.DOMMatrix||!motion?.matches)return
  const templates=new Map(),layers=[]
  for(const use of wash.querySelectorAll('use')){
    const id=use.getAttribute('href').slice(1)
    let image=templates.get(id)
    if(!image){
      const source=document.getElementById(id)
      image=document.createElement('canvas')
      image.width=672
      image.height=288
      const ctx=image.getContext('2d')
      ctx.setTransform(3,0,0,3,336,144)
      for(const shape of source.children){
        ctx.fillStyle=shape.getAttribute('fill')||source.getAttribute('fill')
        if(shape.localName==='path')ctx.fill(new Path2D(shape.getAttribute('d')))
        else{
          const num=k=>Number(shape.getAttribute(k))
          ctx.beginPath()
          ctx.ellipse(num('cx'),num('cy'),num('rx')||num('r'),num('ry')||num('r'),0,0,2*Math.PI)
          ctx.fill()
        }
      }
      templates.set(id,image)
    }
    const effect=use.getAnimations()[0]?.effect
    if(!effect)return
    const {duration,delay}=effect.getTiming()
    const keys=effect.getKeyframes().map(k=>({
      at:k.computedOffset,alpha:Number(k.opacity),matrix:new DOMMatrix(k.transform)
    }))
    const anchor=use.parentNode.transform.baseVal.consolidate().matrix
    layers.push({image,anchor,keys,duration,delay})
  }
  if(!layers.length)return
  const strip=document.getElementById('washStrip')
  const ctx=strip.getContext('2d')
  if(!ctx)return
  // Keep animated sea paths on the same transparent strip. Otherwise every
  // drift keyframe can invalidate the whole SVG, including the stationary ship.
  const bands=[]
  for(const node of document.querySelectorAll('.seaBand')){
    const effect=node.getAnimations()[0]?.effect
    if(!effect)return
    const {duration,delay}=effect.getTiming()
    let fill=node.getAttribute('fill')
    if(fill==='url(#swell)'){
      const {y,height}=node.getBBox()
      fill=ctx.createLinearGradient(0,y,0,y+height)
      fill.addColorStop(0,'#45b5bd')
      fill.addColorStop(1,'#14638c')
    }
    bands.push({path:new Path2D(node.getAttribute('d')),duration,delay,fill})
  }
  const depth=ctx.createLinearGradient(0,436,0,900)
  depth.addColorStop(0,'rgba(18,141,173,0)')
  depth.addColorStop(1,'rgba(6,69,113,.44)')
  document.getElementById('clashStage').classList.add('cachedWash')
  const start=battleTime()
  return now=>{
    const scale=viewScale
    if(strip.width!==Math.round(1600*scale)){
      strip.width=Math.round(1600*scale)
      strip.height=Math.round(560*scale)
    }
    ctx.setTransform(1,0,0,1,0,0)
    ctx.clearRect(0,0,strip.width,strip.height)
    const elapsed=Math.max(0,now-start)
    ctx.setTransform(scale,0,0,scale,0,-340*scale)
    ctx.globalAlpha=1
    ctx.save()
    ctx.beginPath()
    ctx.rect(0,436,1600,464)
    ctx.clip()
    for(const band of bands){
      // seaDrift: a symmetric ease-in-out about x=800, from (-14,6) to (14,-6).
      const phase=((elapsed-band.delay)%band.duration)/band.duration
      const u=easeWash(1-Math.abs(2*phase-1))
      ctx.save()
      ctx.translate(28*u-14-800*.022,6-12*u)
      ctx.scale(1.022,1)
      ctx.fillStyle=band.fill
      ctx.fill(band.path)
      ctx.restore()
    }
    ctx.fillStyle=depth
    ctx.fillRect(0,436,1600,464)
    ctx.restore()
    for(const layer of layers){
      const {keys,duration,delay,anchor:m}=layer
      const phase=((Math.max(0,now-start)-delay)%duration)/duration
      let i=1
      while(keys[i].at<phase)i++
      const left=keys[i-1],right=keys[i]
      const t=easeWash((phase-left.at)/(right.at-left.at))
      ctx.globalAlpha=left.alpha+(right.alpha-left.alpha)*t
      if(!ctx.globalAlpha)continue
      const a=left.matrix,b=right.matrix
      ctx.setTransform(scale*m.a*(a.a+(b.a-a.a)*t),0,0,scale*m.d*(a.d+(b.d-a.d)*t),
        scale*(m.e+m.a*(a.e+(b.e-a.e)*t)),scale*(m.f-340+m.d*(a.f+(b.f-a.f)*t)))
      ctx.drawImage(layer.image,-112,-48,224,96)
    }
  }
}
// CSS ease-in-out cubic-bezier(.42,0,.58,1).
function easeWash(x){
  let u=x
  for(let i=0;i<4;i++)u-=(u*(1.26+u*(-.78+.52*u))-x)/(1.26+u*(-1.56+1.56*u))
  return u*u*(3-2*u)
}
let paintWash
function startClash(images){
  // Reuse the decoded PNG instead of asking WebKit to draw an SVG image node.
  if(images?.has('cannonball.png'))ballImage=images.get('cannonball.png')
  resizeClash()
  prepareSounds()
  // If keyframe introspection is unavailable, retain the original SVG waves.
  try{paintWash=cacheWash()}catch{paintWash=null}
  draw()
  nextShot=navalShotSeconds>0?battleTime()+navalShotSeconds*1000:Infinity
  requestAnimationFrame(update)
}

















