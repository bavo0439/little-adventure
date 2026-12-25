require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('fs')
const html=require('./browser-fixture.cjs')().replace('<title>','<base href="../outputs/paper-craft/"><title>')
fs.writeFileSync('temp/check-hybrid.html',html.replace('if(state)init();else chooseLevel();',`
;(async()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const pause=()=>new Promise(resolve=>setTimeout(resolve,35))
 async function image(slot){
   for(let n=0;n<60;n++){
     const src=slot.querySelector('image')?.getAttribute('href')
     if(src)return src
     await pause()
   }
   throw Error('Sprite missing')
 }
 state=fresh('easy');state.ready=true;init()
 const slot=nodes[0].querySelector('.chest'),old=slot.firstChild
 state.islands[0].open=true
 TreasureArt.setMap(slot,true)
 check(!old.isConnected,'old node retained')
 const closed=await image(nodes[1].querySelector('.chest')),opened=await image(slot)
 check(closed!==opened&&slot.childElementCount===1,'sprite collision')
 check(await image(nodes[2].querySelector('.chest'))===closed,'shared cache')
 state=JSON.parse(JSON.stringify(state))
 draw()
 check(await image(nodes[0].querySelector('.chest'))===opened,'restore failed')
 check(!slot.isConnected,'old slot retained')
 const frames=[]
 window.requestAnimationFrame=fn=>frames.push(fn)
 box('Chest',[])
 TreasureArt.celebrate(gate)
 TreasureArt.celebrate(gate)
 await pause()
 check(gate.querySelectorAll('.treasureShow').length===1,'duplicate dialog')
 const canvas=gate.querySelector('canvas.treasureShow')
 const now=performance.now()
 for(const ms of [0,400,620,960,1600]){
   for(const fn of frames.splice(0))fn(now+ms)
 }
 check(canvas.getContext('2d').getImageData(300,405,1,1).data[3]>0,'blank canvas')
 check(!frames.length,'still animating')
 document.title='HYBRID PASS'
})().catch(e=>{document.title='FAIL '+e.message; document.body.innerText=e.stack})
`))
