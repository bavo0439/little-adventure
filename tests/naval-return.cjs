const fs=require('node:fs'),path=require('node:path')
const folder=fs.mkdtempSync(path.resolve('temp/navy-return-'))
const read=f=>fs.readFileSync('outputs/paper-craft/'+f,'utf8')
const file=path.join(folder,'map.html')
const base='../../outputs/paper-craft/'
const fight=read('naval/index.html').replace('<title>', '<base href="'+base+'naval/"><script>onerror=m=>parent.postMessage(String(m),"*")</script><title>')
fs.writeFileSync(path.join(folder,'fight.html'),fight+`<script>
const startButton=document.getElementById('startClash')
const observer=new MutationObserver(()=>{
 if(startButton.hidden)return
 observer.disconnect()
 if(nextShot!==Infinity)throw Error('Clock started before ready click')
 startButton.click()
})
observer.observe(startButton,{attributes:true,attributeFilter:['hidden']})
window.addEventListener('naval-ready',()=>{
document.querySelector('#ui [role=button]').onclick()
document.querySelector('button[value=flee]').click()
})
</script>`)
const navy=read('navigation/royal-navy.js')
 .replace('return {start,stageRaid,resetRound,repairInfo,repairCannons,openRepair}','return {start,stageRaid,resetRound,repairInfo,repairCannons,openRepair,contact(){fleet[0].pos={x:state.x+60,y:state.y};clash(fleet[0])}}')
 .replace('naval/index.html?', '../../temp/'+path.basename(folder)+'/fight.html?')
const html=require('./browser-fixture.cjs')()
 .replace('<title>', '<base href="'+base+'"><title>')
 .replace('<script src="./navigation/royal-navy.js"></script>',()=>'<script>'+navy+'</script>')
 .replace('if(state)init();else chooseLevel();',`
 try{
   GameRandom.reset(777)
   state=fresh('normal');state.ready=true;state.x=1100;state.y=720;init()
   state.navy={index:1,leg:0,remainingHp:{navy:120,cannons:[75,60,90]}}
   RoyalNavy.start([medium_royal_navy])
   RoyalNavy.contact()
   if(document.querySelector('.seaViewport').style.display!=='none')throw Error('map still drawing during battle')
   window.addEventListener('message',e=>{
     document.title=e.origin+' '+location.origin+' '+JSON.stringify(e.data);if(e.data?.type==='naval-retreat' && !document.querySelector('iframe') && state.navy.retreat && document.querySelector('.seaViewport').style.display!=='none' &&
       e.data.navy===120 && e.data.cannons.join()==='75,60,90')document.title='Map return PASS'
   })
 }catch(e){document.title=e.stack}
 `)
fs.writeFileSync(file,html)
require('./naval-chrome.cjs')(folder,file,/^Map return PASS/).then(title=>{
 console.log(title)
 if(title!=='Map return PASS')process.exitCode=1
})
