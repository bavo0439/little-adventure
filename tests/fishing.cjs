const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const rod={disabled:true,hidden:true},ctx={W:2450,H:1470,$:()=>rod,land:null,FreeSail:{active:false},clearLine:()=>true}
const api=vm.runInNewContext(fs.readFileSync('outputs/paper-craft/navigation/fishing.js','utf8')+';Fishing',ctx)
let found=0
for(let i=0;i<1000;i++){
 const s=ctx.state={x:420,y:500,bx:1800,by:770}
 api.place(s,()=>i/1000)
 const p=s.fishingArea
 assert.equal(!!p,i<500)
 api.place(s,()=>{throw Error('reroll')})
 api.update()
 assert(rod.disabled)
 if(!p)continue
 found++
 assert(Math.hypot(p.x-s.bx,p.y-s.by)>=340)
 s.x=p.x+170;s.y=p.y;api.update();assert(!rod.disabled)
 s.x++;api.update();assert(rod.disabled)
 s.x=p.x;ctx.land={};api.update();assert(rod.hidden&&rod.disabled);ctx.land=null
}
console.log(found,'of 1000 stratified draws, range and persistence OK')
