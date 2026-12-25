require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('fs')
const html=require('./browser-fixture.cjs')().replace('<title>','<base href="../outputs/paper-craft/"><title>')
fs.writeFileSync('temp/check-fog.html',html.replace('if(state)init();else chooseLevel();',`
try{
 const check=(test,msg)=>{if(!test)throw Error(msg)}
 GameRandom.reset(777)
 state=fresh('normal');state.ready=true;state.x=1100;state.y=720;init()
 const fog=$('seaFog')
 function test(){
  const b=fog.getBoundingClientRect(),m=sea.getScreenCTM()
  for(const [x,y] of [[0,0],[state.x,state.y],[W,H]]){
   check(Math.abs(b.x+x*b.width/W-(m.a*x+m.e))<1,'fog x')
   check(Math.abs(b.y+y*b.height/H-(m.d*y+m.f))<1,'fog y')
  }
  const alpha=(x,y)=>fog.getContext('2d').getImageData(x/2,y/2,1,1).data[3]
  check(alpha(1100,720)===0&&alpha(state.x,state.y)===0,'ship covered')
  check(alpha(50,50)>240,'distant fog missing')
 }
 test()
 for(const x of [1130,1230,1500,1610]){state.x=x;position();test()}
 zoom=false;camera();test()
 SeaFog.reset(JSON.parse(JSON.stringify(state.seen)));test()
 zoom=true;camera();test()
 // Simulate an engine that silently ignores destination-out draws.
 const ctx=fog.getContext('2d'),fill=ctx.fillRect
 ctx.fillRect=function(...args){
   if(this.globalCompositeOperation!=='destination-out')fill.apply(this,args)
 }
 SeaFog.reset(state.seen);test()
 state.x=1950;position();test()
 ctx.fillRect=fill
 SeaFog.reset(state.seen);test()
 document.body.insertAdjacentHTML('beforeend','<b style="position:fixed;top:70px;left:15px;background:white;z-index:90">PASS</b>')
}catch(e){document.body.innerText=e.stack}
`))
