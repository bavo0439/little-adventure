const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const rod={disabled:true,hidden:true},ctx={W:2450,H:1470,$:()=>rod,land:null,FreeSail:{active:false},clearLine:()=>true}
const api=vm.runInNewContext(fs.readFileSync('outputs/paper-craft/gameplay/fishing-config.js','utf8')+fs.readFileSync('outputs/paper-craft/navigation/fishing.js','utf8')+';Fishing',ctx)
let found=0,counts=[0,0,0,0]
for(let i=0;i<1000;i++){
 const s=ctx.state={x:420,y:500,bx:1800,by:770}
 api.place(s,()=>i/1000)
 const p=s.fishingArea
 assert.ok(p)
 const spots=[p,s.secondFishingArea,s.thirdFishingArea,s.fourthFishingArea].filter(Boolean)
 assert.equal(spots.length,i<150?1:i<450?2:i<850?3:4)
 counts[spots.length-1]++
 for(const a of spots)for(const b of spots)if(a!==b)assert(Math.hypot(a.x-b.x,a.y-b.y)>=200)
 for(const first of spots){
   const copy={...s}
   for(const used of [first,...spots.filter(x=>x!==first)]){
     Object.assign(copy,used)
     assert(api.near(copy))
     api.consume(copy)
     assert(!api.near(copy))
   }
   assert.equal(copy.fishingArea,null)
 }
 api.place(s,()=>{throw Error('reroll')})
 api.update()
 assert(rod.disabled)
 found++
 assert(Math.hypot(p.x-s.bx,p.y-s.by)>=340)
 s.secondFishingArea=s.thirdFishingArea=s.fourthFishingArea=null
 s.x=p.x+170;s.y=p.y;api.update();assert(!rod.disabled)
 s.x++;api.update();assert(rod.disabled)
 s.x=p.x;ctx.land={};api.update();assert(rod.hidden&&rod.disabled);ctx.land=null
}
assert.deepEqual(counts,[150,300,400,150])
const overlap={x:140,y:0,fishingArea:{x:0,y:0},secondFishingArea:{x:200,y:0}}
api.consume(overlap)
assert.equal(overlap.fishingArea.x,0)
assert.equal(overlap.secondFishingArea,null)
console.log(found,'of 1000 stratified draws, range and persistence OK')
