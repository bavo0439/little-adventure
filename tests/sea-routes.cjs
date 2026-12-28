const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const NavigationConfig=vm.runInNewContext(fs.readFileSync('outputs/paper-craft/navigation/config.js','utf8')+';NavigationConfig')
const ship={x:100.5,y:255.3}
const Coast={water:()=>true}
const ctx=vm.createContext({NavigationConfig,state:ship,Coast,W:720,H:520})
const routes=vm.runInContext(fs.readFileSync('outputs/paper-craft/navigation/pathfinding.js','utf8')+';SeaRoutes',ctx)
const dest={x:600.1,y:256.7}
function verify(start,end){
 const steps=ctx.path(end,start)
 assert.ok(steps?.length)
 assert.equal(steps.at(-1),end)
 let p=start
 for(const q of steps){
   assert.ok(ctx.clearLine(p,q))
   p=q
 }
 return steps
}
routes.prepare()
assert.equal(ctx.path(dest).length,1)
assert.equal(ctx.path({x:10,y:30}),undefined)
// A barrier between grid columns must block diagonal and horizontal edges.
Coast.water=(x,y)=>x<305||x>315||y>=400
routes.prepare()
assert.equal(ctx.path({x:310,y:300}),undefined)
const around=verify(ship,dest)
assert.ok(around.some(p=>p.y>=400))
verify(dest,ship)
verify({x:304.9,y:300.5},dest)
verify({x:60,y:100},{x:660,y:480})
const mid={x:(ship.x+around[0].x)/2,y:(ship.y+around[0].y)/2}
verify(mid,{x:500,y:150})
// New voyage: no stale edges, even after a failed search.
Coast.water=x=>x<305||x>315
routes.prepare()
assert.equal(ctx.path(dest),undefined)
Coast.water=(x,y)=>x<305||x>315||y<180
routes.prepare()
assert.ok(verify(ship,dest).some(p=>p.y<180))
assert.deepEqual(ship,{x:100.5,y:255.3})
console.log('A* direct paths, shoreline, detours, mid-sail rerouting, blocked routes and grid rebuild OK')

// Click/tap through the actual map handler with a square shore at two scales.
{
 const read=name=>fs.readFileSync('outputs/paper-craft/navigation/'+name+'.js','utf8')
 const sea={classList:{toggle(){},contains:()=>false},getScreenCTM:()=>({inverse:()=>null})}
 const state={x:95,y:540,islands:[{x:560,y:530,s:1,unit:1},{x:1250,y:530,s:.45,unit:1}]}
 let result,entered
 const map=vm.createContext({NavigationConfig,W:1600,H:1100,sea,state,window:{},land:null,cam:{},visible:()=>true,
   DOMPoint:class{constructor(x,y){this.x=x;this.y=y}matrixTransform(){return this}},
   sail:(p,done)=>result={p,done},enter:i=>entered=i,hint:assert.fail,
   Archipelago:{pier:()=>({end:{x:48,y:240}})}})
 const coast=vm.runInContext(read('coast')+';Coast',map)
 const grid=vm.runInContext(read('pathfinding')+';SeaRoutes',map)
 vm.runInContext(read('map-input'),map)
 const square={getTotalLength:()=>1920,getPointAtLength:d=>{
   const k=Math.floor(d/480),a=d%480-240
   return {x:[a,240,-a,-240][k],y:[-240,a,240,-a][k]}
 }}
 coast.prepare(square,state.islands,map.H)
 grid.prepare()
 function click(x,y,idx,type='mouse',dock=false){
   result=null
   sea.onpointerdown({isPrimary:true,pointerType:type,clientX:x,clientY:y})
   sea.onclick({clientX:x,clientY:y,target:{closest:s=>s==='[data-idx]'&&idx!=null?{dataset:{idx}}:s==='.dock'&&dock}})
   assert(result)
   assert(map.safe(result.p.x,result.p.y))
   assert(map.path(result.p)?.length)
   return result
 }
 for(const [i,o] of state.islands.entries()){
   for(const type of ['mouse','touch']){
     for(const [dx,dy] of [[0,0],[80,0],[-80,0],[0,80],[0,-80]]){
       const {p,done}=click(o.x+dx,o.y+dy,i,type)
       assert.equal(done,undefined)
       assert([[1,0],[-1,0],[0,1],[0,-1]].some(([x,y])=>!coast.water(p.x+x,p.y+y)))
       if(dx)assert((p.x-o.x)*dx>0)
       if(dy)assert((p.y-o.y)*dy>0)
     }
   }
 }
 const seaTap=click(170,280)
 assert.equal(seaTap.p.x,170)
 assert.equal(seaTap.p.y,280)
 click(560,770,0,'touch',true).done()
 assert.equal(entered,0)
 let pans=0
 Object.assign(map,{zoom:true,innerWidth:800,innerHeight:600,camera:()=>pans++})
 for(const pointerType of ['mouse','touch']){
   const down={isPrimary:true,pointerType,pointerId:7,clientX:170,clientY:280,target:{closest:q=>q==='#sea,#mapShips'}}
   const up={...down,clientX:174}
   sea.onpointerdown(down)
   map.window.onpointerup(up)
   assert.equal(result.p.x,170)
   result=null
   sea.onclick(up)
   assert.equal(result,null,'no duplicate click')
   sea.onpointerdown(down)
   sea.onpointermove({...down,clientX:200})
   map.window.onpointerup(up)
   sea.onclick(up)
   assert.equal(result,null,'drag cannot reroute')
   sea.onpointerdown(down)
   map.window.onpointercancel()
   map.window.onpointerup(up)
   sea.onclick(up)
   assert.equal(result,null,'cancel cannot reroute')
 }
 assert.equal(pans,2)
 console.log('Mouse/touch inland taps, hull clearance, sailing routes, sea taps and dock entry OK')
}
