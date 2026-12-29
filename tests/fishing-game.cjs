const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const folder=path.resolve('temp/fishing-check')
fs.mkdirSync(folder,{recursive:true})
const html=fs.readFileSync('outputs/paper-craft/index.html','utf8')
 .replace('<script src="./main.js">','<script>speak=(text,opts,fairy,onend,style)=>spoken.push({text,onend,style,fairy})</script><script src="./main.js">')
const setup=`<base href="../../outputs/paper-craft/"><script>
const errors=[],spoken=[]

window.onerror=m=>errors.push(m)
const frames=new Map()
let id=0,now=100
window.requestAnimationFrame=fn=>{frames.set(++id,fn);return id}
window.cancelAnimationFrame=i=>frames.delete(i)
performance.now=()=>now
function advance(ms){
 while(ms>0){
  const dt=Math.min(ms,250);ms-=dt;now+=dt
  const jobs=[...frames];frames.clear()
  for(const [,fn] of jobs)fn(now)
 }
}
</script>`
function checkGame(){
 // This demo opens directly, without sailing to a spot.
 if(!Advanced.active)state.fishingArea={x:state.x,y:state.y}
 if(!Advanced.active)state.secondFishingArea=state.thirdFishingArea=state.fourthFishingArea=null
 function check(condition,msg){if(!condition)throw Error(msg)}
 function cast(){
  advance(1999)
  check(!$('fhook').hidden&&$('fripple').hidden&&$('fquiz').hidden,'flight')
  advance(1)
  check(!$('fripple').hidden,'splash')
  advance(2999)
  check(!$('fhook').hidden&&$('fquiz').hidden&&document.querySelector('.fswimmer.circling'),'three second orbit')
  advance(1)
  const voice=spoken.at(-1)
  check(voice.text==='ปลากินเบ็ดแล้ว กัปตัน'&&voice.style==='excited'&&$('fquiz').hidden,'bite narration')
  advance(999)
  check($('fquiz').hidden&&$('ftitle').textContent==='Fishing','hold bite without timer')
  advance(1)
  check($('fhook').hidden&&!$('fmouthHook').hidden&&!$('fquiz').hidden&&$('ftitle').hidden&&$('ffightTime').ariaValueNow==='90','fight after one second')
 }
 const swimmers=()=>document.querySelectorAll('.fswimmer')
 if(Advanced.active){
  const requested=new URLSearchParams(location.search).get('difficulty')
  const level=['easy','hard'].includes(requested)?requested:'normal'
  const seconds={easy:13,normal:12,hard:11}[level]
  gate.querySelectorAll('button').forEach(b=>{if(b.textContent.includes('Settings'))b.click()})
  const fishing=gate.querySelector('.mixPanel')
  check(fishing&&!fishing.querySelector('input,button,select')&&['Easy · 13','Normal · 12','Hard · 11'].every(t=>fishing.textContent.includes(t)),'read-only fishing settings')
  gate.querySelector('.testTools button').click()
  const before=localStorage.getItem(key)
  ;[...gate.querySelectorAll('button')].find(b=>b.textContent.includes('Mini Games')).click()
  const enter=()=>[...gate.querySelectorAll('button')].find(b=>b.textContent.includes('Fishing')).click()
  enter()
  check($('fishingGame').open&&$('fcall'),'advanced entry')
  if(!swimmers().length)$('fcall').click()
  GameRandom.next=()=>0
  advance(5000)
  const active=()=>[...swimmers()].filter(b=>!b.disabled)
  check(!active().length,'regular flee')
  advance(14000)
  for(let n=1;n<=3;n++){
   $('fcall').click()
   check(active().length===n,'instant spawn')
  }
  for(let n=0;n<10;n++){
   const old=active()
   $('fcall').click()
   check(active().length===3&&active().filter(b=>old.includes(b)).length===2,'replace one old fish')
  }
  GameRandom.next=()=>.9
  advance(1000)
  check($('fend').hidden,'empty timer cleared')
  const generate=FireMath.question
  let mathLevel
  FireMath.question=id=>{mathLevel=id;return generate(id,()=>.5)}
  active()[0].click();cast()
  check(mathLevel===level&&!$('ftime')&&!$('fmeter'),'advanced math and attack timer '+level)
  check($('fcall').hidden&&$('fanswers').children.length===4,'real fight')
  advance(seconds*1000)
  check(Math.abs(parseFloat(document.querySelector('.fswimmer.swimming').style.left)-66.6667)<.01,'first attack distance '+level)
  advance(seconds*5000)
  check(!$('fend').hidden,'escape')
  $('fback').click()
  check(gate.open&&!$('fishingGame')&&localStorage.getItem(key)===before,'return and isolated save')
  enter();check(state.difficulty===level,'reopen fishing level');$('fexit').click();check(gate.open,'close')
  return
 }
 const heard=()=>spoken.at(-1)?.text
 const gone='ปลาหนีไปแล้ว ออกเดินทางกันต่อ'
 check(heard()==='เจอปลาแล้ว จับปลาให้ได้นะกัปตัน'&&!$('fishingGame').innerText.includes(heard()),'arrival narration')
 check(!$('fcall'),'no call outside Advanced')
 const sounds=[]
 const playResult=GameSound.result
 const results=[]
 GameSound.result=name=>{results.push(name);return playResult(name)}
 for(const name of ['answer','fishCatch']){
  const play=GameSound[name]
  GameSound[name]=(...args)=>{sounds.push(name==='answer'?args[0]:name);return play(...args)}
 }
 if(location.search==='?bossSound'){
  $('fexit').click()
  const schedule=window.setTimeout
  let launch
  window.setTimeout=(fn,ms)=>ms===950?(launch=fn,0):schedule(fn,ms)
  const generate=FireMath.question
  let q
  FireMath.question=id=>q=generate(id)
  FireFight.start()
  window.setTimeout=schedule
  launch()
  const wrong=[...$('fireChoices').children].filter(b=>Number(b.textContent)!==q.answer)
  wrong[0].click();wrong[1].click()
  check(sounds.join()==='false,false','boss retry and miss buzzer')
  return
 }
 check(document.querySelector('#fscore .fishIcon')?.innerHTML===$('fishBadge').innerHTML,'score icon')
 const options=()=>[...$('fanswers').children]
 function answer(right){
  const tokens=$('fmath').getAttribute('aria-label').split(' ')
  const valid=b=>{
   const n=tokens.map(t=>t==='?'?b.textContent:t)
   let total=Number(n[0])
   for(let i=1;i<n.length-2;i+=2)total+=(n[i]==='+'?1:-1)*Number(n[i+1])
   return total===Number(n.at(-1))
  }
  check(options().filter(valid).length===1,'unique answer')
  options().find(b=>!b.disabled&&valid(b)===right).click()
 }
 check(key==='pirate-fishing-demo-v1'&&swimmers().length===3,'demo')
 check(state.crew.fishingEquipment.rod==='basic_fishing_rod'&&state.crew.fishingEquipment.hook==='basic_fishing_hook','default gear')
 const widths=[...swimmers()].map(b=>parseFloat(getComputedStyle(b.firstElementChild).width))
 widths.forEach((w,i)=>check(Math.abs(w-widths[0]*[1,2,4.5][i])<1,'fish scale'))
 check($('fishing-ship')&&$('fishingCaptainFace')&&getComputedStyle(document.querySelector('#fboat .heldSword')).display==='none','map boat and captain')
 check([FireMath.rules.easy.seconds,FireMath.rules.normal.seconds,FireMath.rules.hard.seconds].join()==='8,7,6','dragon timing')
 const counts={}
 for(let i=0;i<100;i++){
  const size=FishingGame.roll(()=>i/100)
  counts[size]=(counts[size]||0)+1
 }
 for(const [size,stat] of Object.entries(fishStats))check(counts[size]===stat.chance,size)
 if(location.search==='?swim')return
 const generate=FireMath.question
 check([fishTickSecondEasy,fishTickSecondNormal,fishTickSecondHard].join()==='13,12,11','fishing intervals')
 const tickMs=fishTickSecondNormal*1000
 const timing=location.search==='?timing'
 if(['?catch','?whale','?clouds'].includes(location.search)){
  // Finish the CSS camera pan before the simulated answers; the lift uses the test clock.
  const style=document.createElement('style')
  style.textContent='#fishingGame *{transition:none!important}'
  document.head.append(style)
 }
 if(timing){
  for(const [level,seconds] of Object.entries({easy:8,normal:7,hard:6})){
   // Sample both blank positions at each midpoint of 240 equal probability intervals.
   const counts=[0,0,0,0,0,0,0]
   for(let i=0;i<240;i++)for(const side of [.25,.75]){
    let first=true
    const q=generate(level,()=>first?(first=false,(i+.5)/240):side)
    const valid=q.choices.filter(n=>{
     const terms=q.tokens.map(t=>t==='?'?n:t)
     let value=terms[0]
     for(let k=1;k<terms.length-2;k+=2)value+=terms[k]==='+'?terms[k+1]:-terms[k+1]
     return value===terms.at(-1)
    })
    check(valid.length===1&&valid[0]===q.answer,'equation and choices')
    check(q.ops.length===1||q.tokens.at(-1)==='?','only hide result with three numbers')
    if(q.tokens.at(-1)!=='?')check(FireArt.row(q).includes('<b>?</b>')&&FireArt.row(q).includes('>=</span>'),'dragon missing number')
    const extra=q.ops.length===2
    const group=extra?6:(q.ops[0]==='+'?0:3)+q.tokens.indexOf('?')/2
    counts[group]++
    const expected=(seconds+(extra?5:0))*1000
    check(FireMath.round(q,170).end===170+expected,'dragon timer reset '+level)
   }
   // +A, +B, sum, −A, −B, difference, three numbers
   const expectedCounts={easy:[36,36,168,36,36,168,0],normal:[36,36,144,36,36,144,48],hard:[36,36,132,36,36,132,72]}
   check(counts.join()===expectedCounts[level].join(),'question distribution '+level+' '+counts)
  }
 }
 let draw=timing||location.search==='?clouds'?0:.5
 FireMath.question=id=>generate(id,()=>draw)
 swimmers()[0].click()
 if(location.search==='?cancelCast'){
  advance(5100)
  $('fexit').click();FishingGame.open(true)
  advance(1000)
  check($('fquiz').hidden&&swimmers().length===3,'ignore old bite narration')
  return
 }
 if(location.search==='?orbit'){advance(2600);return}
 if(location.search==='?bite'){advance(5100);return}
 cast()
 check(swimmers().length===1&&options().length===4,'hook')
 if(location.search==='?clouds'){
  advance(500)
  const cloud=$('fmath'),firstX=cloud.getBoundingClientRect().left
  check(Number(cloud.style.opacity)<1,'fade in')
  advance(4000)
  check(cloud.getBoundingClientRect().left>firstX&&Number(cloud.style.opacity)===1,'cloud drifts right')
  check($('fmath').children.length===1&&$('fmath').textContent===$('fmath').getAttribute('aria-label'),'single equation cloud')
  return
 }
 if(location.search==='?bubbles'){
  advance(800)
  const first=options()[0]
  for(let i=0;i<650;i++){
   advance(20)
   const rects=options().map(b=>b.getBoundingClientRect())
   for(const [j,r] of rects.entries())for(const o of rects.slice(j+1)){
    check(Math.hypot(o.x-r.x,o.y-r.y)>=r.width-.5,'bubble overlap')
   }
  }
  check(first===options()[0],'before refresh')
  advance(1200)
  check(first!==options()[0]&&document.querySelector('.fburst'),'pop and replace')
  advance(3400);return
 }
 if(location.search==='?deadline'){
  for(const level of ['easy','normal','hard']){
   $('fexit').click()
   state.difficulty=level
   FishingGame.open(true)
   draw=0
   swimmers()[0].click()
   check($('ftitle').textContent==='Fishing','no timer during cast')
   cast();advance(15000);answer(true)
   for(let i=0;i<2;i++){advance(15000);answer(true)}
   check($('ffightTime').ariaValueNow==='45'&&$('ffightTime').firstElementChild.style.clipPath.includes('50%'),'half time')
   const before=spoken.length
   advance(15000);answer(true);advance(11999)
   check(spoken.length===before,'no early warning')
   advance(1)
   check(heard()==='ใกล้หมดแรงแล้ว สู้ๆนะกัปตัน'&&spoken.at(-1).fairy===$('fenergy'),'female warning at 20%')
   advance(3000);answer(true)
   advance(14999)
   check(spoken.length===before+1,'one warning per fight')
   check($('ffightTime').ariaValueNow==='1'&&$('fend').hidden,'before deadline '+level)
   if(level==='hard'){now++;answer(true)}else advance(1)
   check(!$('fend').hidden&&heard()===gone&&!state.crew.fish&&!state.fishingArea,'timeout '+level)
  }
  return
 }
 if(timing){
  const x=()=>parseFloat(swimmers()[0].style.left)
  const first=options()[0]
  advance(3000);answer(false)
  advance(10000)
  check(Math.abs(x()-(60+40*2/12*13000/(tickMs+5000)))<.01&&options()[0]===first,'bonus and retry at 13s')
  advance(1999);check(options()[0]===first,'question remains')
  draw=.5
  advance(1);check(options()[0]!==first,'15s refresh')
  advance(2*tickMs-10000);check(Math.abs(x()-73.3333)<.01,'base tick unaffected by refresh')
  advance(500);draw=0;answer(true);draw=.5
  advance(tickMs+4500);check(Math.abs(x()-72)<.01,'bonus on next long question')
  return
 }
 if(location.search==='?motion'){
  const svg=swimmers()[0].firstElementChild
  const fish=swimmers()[0],tail=fish.querySelector('.ftail')
  const mouth=new DOMPoint(11,67).matrixTransform(svg.getScreenCTM())
  const hookEnd=new DOMPoint(31,32).matrixTransform($('fmouthHook').firstElementChild.getScreenCTM())
  check(Math.hypot(hookEnd.x-mouth.x,hookEnd.y-mouth.y)<1,'hook aligned to mouth')
  const turns=[],beats=new Set()
  for(let i=0;i<tickMs/100;i++){
   advance(50)
   turns.push(parseFloat(fish.style.getPropertyValue('--sway').split('rotate(')[1]))
   beats.add(getComputedStyle(tail).transform)
  }
  check(Math.min(...turns)<-5&&Math.max(...turns)>5&&beats.size>60,'body turns and tail beats')
  check(Math.abs(parseFloat(fish.style.left)-63.3333)<.001,'half tick')
  advance(tickMs/2)
  check(Math.abs(parseFloat(fish.style.left)-66.6667)<.001,'full tick')
  const tip=()=>new DOMPoint(352,54).matrixTransform(document.querySelector('#fboat .frod').getScreenCTM())
  const resting=tip()
  const startX=parseFloat(fish.style.left)
  answer(true)
  advance(200)
  check(tip().x-$('fboat').getBoundingClientRect().left<$('fboat').getBoundingClientRect().width*.45&&Math.abs(parseFloat($('fline').style.top)-tip().y)<1,'rod behind captain with line')
  check(Math.abs(startX-parseFloat(fish.style.left)-16)<.01,'double the 8% pull')
  const bubbles=document.querySelectorAll('.fanswerBubble')
  check(bubbles.length>=2&&bubbles.length<=3,'answer bubbles')
  check(getComputedStyle(svg.querySelector('.squintEye')).display!=='none','squint')
  const heldX=fish.style.left,heldTip=tip().x
  advance(799)
  check(fish.style.left===heldX&&tip().x===heldTip&&fish.classList.contains('squint'),'hold for 800ms')
  advance(481)
  check(Math.abs(tip().y-resting.y)<1,'rod returns')
  const returning=parseFloat(fish.style.left)
  advance(200)
  check(parseFloat(fish.style.left)>returning&&tip().x===resting.x,'fish swims independently')
  check(Math.abs(parseFloat(fish.style.left)-(startX-8+40*2/12*1.68/fishTickSecondNormal))<.01,'net pull and continuous drift')
  check(!fish.classList.contains('squint')&&getComputedStyle(tail).transform!=='none','resume')
  check(document.querySelectorAll('.flong').length>0,'kelp')
  return
 }
 if(location.search==='?fight'){
  advance(500)
  return
 }
 const old=options()[0]
 answer(false);check(options()[0]===old&&swimmers()[0].style.left==='60%','retry')
 answer(false);advance(400)
 check(options()[0]!==old&&Math.abs(parseFloat(swimmers()[0].style.left)-(60+40*2/12*(.5+400/tickMs)))<.001,'half damage plus 400ms drift')
 advance(tickMs-400);check(swimmers()[0].style.left==='70%','tick')
 check(parseFloat(swimmers()[0].style.top)>55&&swimmers()[0].style.transform.includes('scaleX(-1)'),'swim down-right')
 if(location.search==='?tick')return
 function checkCatch(large){
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   advance(200)
   check(parseFloat(swimmers()[0].style.left)>=20,'never pull past boat')
   advance(800)
  }
  const svg=swimmers()[0].firstElementChild
  const point=(x,y)=>new DOMPoint(x,y).matrixTransform(svg.getScreenCTM())
  const initial=point(11,67).y
  advance(450)
  const midway=point(11,67).y
  advance(550)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)check(midway<initial&&midway>point(11,67).y,'rising fish')
  const head=point(11,67),tail=point(180,67),water=$('fsea').getBoundingClientRect().top
  check(head.y<water&&tail.y>head.y&&Math.abs(head.x-tail.x)<1,'vertical catch')
  check((tail.y>water)===large,'tail depth')
  check(getComputedStyle(svg.querySelector('.caughtEye')).display!=='none'&&$('fend').hidden,'X eye before result')
 }
 if(location.search==='?whale'){
  $('fexit').click()
  const next=GameRandom.next
  GameRandom.next=()=>.99
  FishingGame.open()
  GameRandom.next=next
  swimmers()[0].click();cast()
  for(let i=0;i<50;i++)answer(true)
  checkCatch(true)
  check(state.crew.fish===10,'whale reward')
  return
 }
 for(let i=0;i<7;i++){
  answer(true)
  if(i<6)check(swimmers()[0].style.transform.includes('rotate(22deg) scaleX(-1)'),'face down-right after instant pull')
 }
 checkCatch(false)
 check(sounds.join()===['false','false',...Array(7).fill(true),'fishCatch'].join(),'fish audio sequence')
 if(location.search==='?catch')return
 advance(1300);check(!$('fend').hidden,'show result after lift')
 check(results.join()==='victory','play victory once')
 check($('fresult').textContent==='เย้, ตกปลาได้แล้วกัปตัน'&&heard()===$('fresult').textContent,'win narration')
 check($('fprize').firstElementChild.innerHTML===swimmers()[0].firstElementChild.innerHTML,'caught variant')
 check($('fgain').textContent.trim()==='+1'&&document.querySelector('#fgain .fishIcon')?.innerHTML===$('fishBadge').innerHTML,'reward icon')
 if(location.search==='?reward')return
 check(state.crew.fish===1&&JSON.parse(localStorage.getItem(key)).crew.fish===1&&!state.fishingArea,'reward')
 $('fback').click()
 check($('fishCount').textContent==='1'&&$('fishBadge').getBoundingClientRect().width>0,'fish wallet')
 if(location.search==='?wallet')return
 check(!$('fishingGame')&&$('fishingRod').disabled,'return')
 state.fishingArea={x:state.x,y:state.y}
 Fishing.update();$('fishingRod').click()
 check($('fishingGame')?.open,'rod')
 $('fexit').click()
 FishingGame.open(true);swimmers()[1].click();cast();advance(3*tickMs-250)
 check($('fend').hidden,'medium survives two ticks')
 advance(500)
 check(!$('fend').hidden&&state.crew.fish===1,'escape')
 check(results.length===1&&heard()===gone&&$('fresult').textContent===gone,'escape narration')
 $('fback').click()
 state.crew.fishingEquipment={rod:'super_fishing_rod',hook:'super_fishing_hook'}
 FishingGame.open(true);swimmers()[2].click();cast();advance(tickMs)
 check(swimmers()[0].style.left==='80%','super gear HP')
 answer(true)
 check(swimmers()[0].style.left==='77.6%','super gear damage')
 $('fexit').click()
 state.crew.fishingEquipment={hook:'super_fishing_hook'}
 FishingGame.open(true);swimmers()[0].click();cast()
 answer(true)
 check(swimmers()[0].style.left==='48%','mixed gear damage')
 advance(tickMs)
 check(Math.abs(parseFloat(swimmers()[0].style.left)-53.3333)<.001,'mixed gear HP')
 $('fexit').click()
 state.crew.fishingEquipment={rod:'super_fishing_rod',hook:'super_fishing_hook'}
 GameRandom.next=()=>0
 FishingGame.open()
 check(heard()==='ปลาหายไปไหนหมดนะ'&&!$('fishingGame').innerText.includes(heard()),'empty narration')
 advance(14999);check($('fend').hidden,'wait')
 advance(1);check($('fend').hidden&&state.fishingArea===null&&heard()===gone,'empty narration only')
 spoken.at(-1).onend();check(!$('fishingGame'),'auto return')
 FishingGame.open(true);advance(5000)
 check([...swimmers()].every(b=>b.disabled),'flee')
 GameRandom.next=()=>.8
 const active=()=>[...swimmers()].filter(b=>!b.disabled).length
 const countBefore=spoken.length
 advance(15000);check(heard()==='ปลามาแล้ว จับปลากันเถอะ'&&spoken.length===countBefore+1,'arrival after waiting once')
 check(active()===3&&$('fend').hidden,'repopulation')
 advance(5000);check(active()===3,'limit')
 $('fexit').click()
 GameRandom.next=()=>.99
 FishingGame.open()
 check(Math.abs(parseFloat(getComputedStyle(swimmers()[0].firstElementChild).width)-8*widths[0])<1,'whale scale')
 swimmers()[0].click();cast();advance(tickMs)
 check(!$('fend').hidden&&state.crew.fish===1,'whale escape at exact limit')
}
const fixture=path.join(folder,'check.html')
fs.writeFileSync(fixture,html.replace('<title>',setup+'<title>').replace('</html>',`<script>
try{(${checkGame.toString()})();}catch(e){errors.push(e.stack)}
document.title=errors.join(' | ')||'Fishing PASS'
</script></html>`))
const mode=process.argv[2]||'test'
const url=require('node:url').pathToFileURL(fixture).href+(mode==='advanced'?'?advanced=1'+(process.argv[4]?'&difficulty='+encodeURIComponent(process.argv[4]):''):'?'+mode+'#fishing')
const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'
const output=execFileSync(chrome,['--headless','--disable-gpu','--no-first-run','--disable-background-networking',
 '--user-data-dir='+path.join(folder,'profile'),'--window-size='+(process.argv[3]||'1024,640'),
 '--dump-dom',...(['motion','whale','catch','bubbles','clouds'].includes(mode)?[]:['--force-prefers-reduced-motion']),...(mode==='test'?[]:['--screenshot='+path.join(folder,mode+'.png')]),url],
 {encoding:'utf8',windowsHide:true,maxBuffer:20e6,timeout:30000,stdio:['ignore','pipe','ignore']})
const title=output.match(/<title>([\s\S]*?)<\/title>/)?.[1]
console.log(title)
if(title!=='Fishing PASS')process.exitCode=1

