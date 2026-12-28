const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync('outputs/paper-craft/'+f+'.js','utf8')
let now=0,frameId=0,saved
const frames=new Map(),hud={},noop=()=>{}
const ctx={
 state:{x:0,y:0,crew:{food:2}},land:null,frame:0,scopeStatus:'idle',
 ship:{classList:{add:noop,remove:noop}},GameSound:{sail:noop},at:noop,
 $:()=>({removeAttribute:noop,setAttribute:noop}),document:{getElementById:id=>hud[id]??={}},
 performance:{now:()=>now},path:p=>[p],save:()=>saved=JSON.stringify(ctx.state),
 requestAnimationFrame:fn=>{frames.set(++frameId,fn);return frameId},
 cancelAnimationFrame:id=>frames.delete(id)
}
const wallet=vm.runInNewContext(read('core/config')+read('navigation/config')+read('core/currency-manager')+';'+read('animation')+';CurrencyManager',ctx)
ctx.position=noop
function run(n){
 for(let i=0;i<n;i++){
   assert.equal(frames.size,1)
   const fn=frames.get(frameId);frames.delete(frameId);fn(now+=50)
 }
}
wallet.refreshHUD()
let docked=false
ctx.sail({x:235,y:0},()=>{docked=true})
run(23)
ctx.pendingSeaTap={}
run(10)
assert.equal(ctx.state.x,230)
assert.equal(ctx.state.crew.travelRemainder,230)
ctx.pendingSeaTap=null
assert.equal(hud.foodCount.textContent,'2.0')
ctx.sail({x:230,y:75})
run(6)
assert.equal(hud.foodCount.textContent,'2.0')
run(1)
assert.equal(hud.foodCount.textContent,'1.9')
run(1)
assert.equal(docked,false,'previous dock callback must not run')
ctx.state=JSON.parse(saved)
assert.equal(ctx.state.crew.travelRemainder,5)
ctx.sail({x:525,y:75})
run(30)
assert.equal(hud.foodCount.textContent,'1.8')
assert.equal(ctx.state.crew.travelRemainder,0)
ctx.sail({x:525,y:2475})
run(240)
assert.equal(hud.foodCount.textContent,'1.0')
ctx.advanceShip({x:0,y:0},[{x:100,y:0}],220,100,ctx.$())
assert.equal(ctx.state.crew.travelRemainder,0)
wallet.travel(3000)
assert.equal(hud.foodCount.textContent,'0.0')
console.log('Travel food: reroute, short final step, save/load, 3000 units, navy exclusion and zero floor passed')
