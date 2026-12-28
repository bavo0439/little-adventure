const fs=require('node:fs'),path=require('node:path')
fs.mkdirSync('temp',{recursive:true})
const root=fs.mkdtempSync(path.resolve('temp/naval-mobile-'))
const page=path.join(root,'fight.html')
// Exercise the same source as GitHub Pages, even when the offline ZIP is stale.
const html=fs.readFileSync('outputs/paper-craft/naval/index.html','utf8')
 .replace('<title>', '<base href="../../outputs/paper-craft/naval/"><title>')
if(!html.includes('id="startClash"'))throw Error('Missing startClash button')
// Fail one decode on the narrow screen and verify that retry keeps the clock stopped.
const instrumented=html.replace('<script src=',`<script>
window.addEventListener('error',e=>{parent.document.title='FAIL '+e.message})
let retried=false
if(innerWidth===390){
 const decode=Image.prototype.decode
 Image.prototype.decode=function(){
   if(!retried&&this.src.endsWith('cannon-left-broken.png'))return Promise.reject(Error('test decode'))
   return decode.call(this)
 }
 const retry=document.querySelector('#loading button')
 new MutationObserver(()=>{
   if(retry.hidden)return
   if(nextShot!==Infinity||document.querySelector('#ui [role=button]')){
     parent.document.title='FAIL started during loading'
     return
   }
   retried=true
   retry.click()
 }).observe(retry,{attributes:true,attributeFilter:['hidden']})
}
</script><script src=`)
fs.writeFileSync(page,instrumented+`<script>
if(nextShot!==Infinity||!document.getElementById('loading'))throw Error('Early start')
const startButton=document.getElementById('startClash')
const observer=new MutationObserver(()=>{
 if(startButton.hidden)return
 observer.disconnect()
 if(nextShot!==Infinity)throw Error('Clock started before ready click')
 const stage=document.getElementById('clashStage')
 const r=startButton.getBoundingClientRect()
 if(!stage.hasAttribute('inert')||getComputedStyle(stage).visibility!=='visible'||
    document.querySelectorAll('#cannonLayer image').length!==3||
    Math.abs(r.x+r.width/2-innerWidth/2)>2||Math.abs(r.y+r.height/2-innerHeight/2)>2){
   parent.document.title='FAIL preview'
   return
 }
 startButton.click()
})
observer.observe(startButton,{attributes:true,attributeFilter:['hidden']})
window.addEventListener('naval-ready',()=>{
 try{
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  check(!document.getElementById('loading')&&nextShot-battleTime()>6800,'clock')
  check(document.querySelectorAll('#fleet .ready').length===6,'Navy')
  const sprites=[...document.querySelectorAll('#cannonLayer image')]
  check(sprites.length===3,'Pirate')
  check(innerWidth!==390||retried,'retry')
  check(document.querySelectorAll('#ui [aria-label*=" = "]').length===12,'choices')
  const c=cannons[0],before=hp
  const pick=[...document.querySelectorAll('#ui [role=button]')].find(el=>el.getAttribute('aria-label')===c.q.formula+' = '+c.q.answer)
  pick.onclick()
  document.querySelector('#ui [aria-label^="คบไฟ"]').onclick()
  update(c.lit+2220);update(c.lit+3450)
  check(hp===before-10,'damage')
  check(!document.getElementById('victoryFood'),'early reward')
  hp=0;finishBattle();draw()
  check(document.querySelectorAll('#victoryFood path').length===8,'food icon')
  parent.document.title='PASS '+innerWidth+'x'+innerHeight
 }catch(e){parent.document.title='FAIL '+e.message}
})
</script>`)
async function checkScreens(){
for(const size of ['390,844','844,390','1366,768']){
 const [w,h]=size.split(',')
 const wrapper=path.join(root,'viewport.html')
 fs.writeFileSync(wrapper,'<title>pending</title><iframe width="'+w+'" height="'+h+'" src="fight.html"></iframe>')
 const title=await require('./naval-chrome.cjs')(path.join(root,size),wrapper,/^(PASS|FAIL)/,['--allow-file-access-from-files','--window-size='+size])
 console.log(size,title)
 if(!title?.startsWith('PASS')){process.exitCode=1;break}
}
}
checkScreens().catch(e=>{console.error(e);process.exitCode=1})
