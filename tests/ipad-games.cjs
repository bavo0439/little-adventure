const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const dir=path.resolve('temp/ipad-games')
fs.mkdirSync(dir,{recursive:true})
function run(game){
 const check=(v,msg)=>{if(!v)throw Error(msg)}
 const timers=new Map(),frames=new Map()
 let id=0,now=100,voice
 performance.now=()=>now
 window.requestAnimationFrame=fn=>{frames.set(++id,fn);return id}
 window.cancelAnimationFrame=i=>frames.delete(i)
 window.setTimeout=(fn,ms)=>{timers.set(++id,{fn,ms});return id}
 window.clearTimeout=i=>timers.delete(i)
 const synth={resume(){},cancel(){},getVoices(){return []},speak(u){voice=u}}
 Object.defineProperty(window,'speechSynthesis',{value:synth})
 Object.defineProperty(navigator,'userAgent',{value:'Mozilla/5.0 (iPad; CPU OS 15_8 like Mac OS X)'})
 const tick=n=>{
   while(n-->0)for(const [key,t] of [...timers]){
     if(t.ms===SpeechConfig.checkMs&&timers.delete(key))t.fn()
   }
 }
 if(game==='chase'){
   synth.speaking=false
   prepareChase()()
   const keys=document.querySelector('.mcKeys'),replay=document.querySelector('[aria-label="ฟังอีกครั้ง"]')
   const first=voice
   check(keys.hidden&&first,'direction prompt')
   tick(12)
   check(!keys.hidden&&keys.querySelector('button:enabled'),'silent direction unlock')
   synth.speaking=true
   replay.click()
   first.onend()
   check(keys.hidden&&voice!==first,'late end')
   voice.onstart()
   tick(12)
   check(!keys.hidden,'stuck direction unlock')
   replay.click()
   voice.onend()
   check(!keys.hidden,'normal end')
 }else{
   state=fresh('easy');crewInit();state.ready=true
   // The map is not mounted in this standalone scene.
   save=hint=JumpingFish.show=Fishing.update=()=>{}
   state.fishingArea={x:state.x,y:state.y}
   state.secondFishingArea=state.thirdFishingArea=state.fourthFishingArea=null
   GameRandom.next=()=>0
   synth.speaking=false
   FishingGame.open()
   for(let i=0;i<60;i++){
     now+=250
     const jobs=[...frames];frames.clear()
     for(const [,fn] of jobs)fn(now)
   }
   check($('fishingGame')&&voice.text.includes('ปลาหนีไปแล้ว'),'empty narration')
   const old=voice
   tick(12)
   check(!$('fishingGame'),'auto return')
   FishingGame.open(true)
   old.onend()
   check($('fishingGame'),'late end closed new scene')
 }
}
for(const game of ['chase','fishing']){
 const chase=game==='chase'
 const html=chase?fs.readFileSync('outputs/paper-craft/minigames/merchant-chase.html','utf8')
   .replace('GameLoading.mount(prepareChase)','void 0')
   :require('./browser-fixture.cjs')().replace('if(state)init();else chooseLevel();','')
 const file=path.join(dir,game+'.html')
 fs.writeFileSync(file,html.replace('<title>',`<base href="../../outputs/paper-craft/${chase?'minigames/':''}"><title>`)
   .replace('</html>',`<script>window.addEventListener('DOMContentLoaded',()=>{
     try{(${run.toString()})('${game}');document.title='PASS ${game}'}
     catch(e){document.title=e.stack}
   })</script></html>`))
 const data=execFileSync(process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',
   ['--headless','--disable-gpu','--no-first-run','--disable-background-networking','--user-data-dir='+path.join(dir,'profile'),
    '--dump-dom',require('node:url').pathToFileURL(file).href],
   {encoding:'utf8',windowsHide:true,maxBuffer:20e6,timeout:30000,stdio:['ignore','pipe','ignore']})
 const title=data.match(/<title>([\s\S]*?)<\/title>/)?.[1]
 console.log(title)
 if(title!=='PASS '+game)process.exitCode=1
}
