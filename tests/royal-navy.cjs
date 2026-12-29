const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process')
function checkFleet(){
 const assert=require('node:assert/strict'),vm=require('vm')
 const read=f=>fs.readFileSync('outputs/paper-craft/'+f+'.js','utf8')
 const frames=new Map(),boats=new Set()
 let id=0,now=0,paths=0,moves=0,turns=0
 function element(){
   return {dataset:{},style:{},classList:{add(){},toggle(){}},append(){},removeAttribute(){},
     cloneNode:element,querySelector:element,querySelectorAll:()=>[],remove(){boats.delete(this)},
     insertAdjacentHTML(_,html){assert.match(html,/(flagship|brig|cutter).svg/)},
     setAttribute(k){if(k==='transform')turns++}}
 }
 const ctx=vm.createContext({
   state:{x:1000,y:700},land:null,cam:null,performance:{now:()=>now},
   document:{hidden:false,createElementNS:element},$:element,ship:{...element(),before:b=>boats.add(b)},
   requestAnimationFrame:fn=>{frames.set(++id,fn);return id},cancelAnimationFrame:i=>frames.delete(i),
   safe:()=>true,Coast:{offshore:(_,clearance)=>(assert.equal(clearance,100),{clear:()=>true,sheltered:(x,y,r)=>{assert.equal(r,100);return ctx.inShelter}})},
   createSeaRoutes:()=>({prepare(){},visible:()=>true,find:(p,q)=>{paths++;ctx.lastBoat=p;return [q]}}),
   at:(b,x,y)=>{moves++;b.x=x;b.y=y}
 })
 const start=vm.runInContext([['navigation/config','naval/config','navigation/royal-navy-config'].map(read).join('\n'),
   'Math.random=(()=>{let n=777;return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})();',
   read('core/currency-manager'),read('animation'),read('navigation/royal-navy'),'()=>RoyalNavy.start([large_royal_navy,large_royal_navy])'].join('\n'),ctx)
 function step(n=1){
   while(n--){
     assert.equal(frames.size,1)
     const fn=frames.get(id),before=paths
     frames.delete(id);fn(now+=1000/60)
     assert.ok(paths-before<=1)
   }
 }
 start();start();assert.equal(boats.size,2)
 step()
 const [a,b]=boats
 const positions=()=>[a.x,a.y,b.x,b.y]
 const initial=positions()
 for(const boat of boats)assert.ok(Math.hypot(boat.x-1000,boat.y-700)>=1000)
 step(120);assert.deepEqual(positions(),initial);assert.equal(paths,0)
 assert.equal(turns,2)
 ctx.state.startedSailing=true
 ctx.state.x=-2000;ctx.state.y=0
 step(2);assert.notDeepEqual(positions(),initial)
 moves=0;step(60);assert.equal(moves,60)
 ctx.cam={cx:-3000,cy:0,width:500,height:500}
 step();const x=a.x,y=a.y
 moves=0;step(60);assert.equal(moves,0)
 assert.ok(a.style.display&&b.style.display)
 ctx.cam=null;step();assert.equal(moves,2)
 assert.ok(Math.abs(Math.hypot(a.x-x,a.y-y)-124)<2.01)
 ctx.state={startedSailing:true,x:a.x+400,y:a.y};const near=a.x
 step(3);assert.ok(Math.abs(a.x-near-6)<.001)
 ctx.inShelter=true;ctx.state.x++
 const before=paths
 step(30);assert.equal(paths,before)
 assert.ok(Math.abs(a.y-ctx.state.y)>1,'random patrol after entering shelter')
 ctx.inShelter=false;ctx.state={startedSailing:true,x:a.x+200,y:a.y}
 step(3);assert.ok(paths>before,'pursuit resumes')
 ctx.state={x:1000,y:700}
 vm.runInContext('RoyalNavy.start([large_royal_navy])',ctx)
 step()
 const [single]=boats
 ctx.state={startedSailing:true,x:single.x-300,y:single.y};step()
 const count=paths,position=ctx.lastBoat
 ctx.state={startedSailing:true,x:position.x+810,y:position.y}
 step(2);assert.equal(paths,count,'outside detection range')
 ctx.state={startedSailing:true,x:position.x-800,y:position.y}
 step();assert.equal(paths,count+1,'back in range')
 ctx.land={};step();assert.equal(single.style.display,'none')
 ctx.land=null;step();assert.equal(single.style.display,'')
 let scene
 Object.assign(ctx,{window:{addEventListener(){},removeEventListener(){}},pausePlay(){},save(){},Advanced:{active:false},CannonStatus:{refresh(){}}})
 Object.assign(ctx.document,{querySelector:()=>null,getElementById:()=>null,body:element(),
   createElement:tag=>tag==='iframe'?(scene=element()):{...element(),showModal(){}}})
 const auto=vm.runInContext('()=>RoyalNavy.start()',ctx)
 for(const [roll,index,won] of [[0,0,true],[.5,1,true],[.8,2,true],[.999,2,false],[.2,0,false],[.5,1,'flee']]){
   ctx.state={x:1000,y:700,n:0,order:[0,1,2,3],islands:[{open:true},{},{},{}],coins:index===0?3:8,crew:{food:1.2}}
   ctx.roll=roll;vm.runInContext('Math.random=()=>roll',ctx)
   auto();step();assert.equal(ctx.state.navy,undefined)
   if(roll===.2)ctx.state.navy={done:true}
   ctx.state.n=1;step()
   const leg=1+Math.floor(roll*4)
   assert.equal(ctx.state.navy.index,index)
   assert.equal(ctx.state.navy.leg,leg)
   ctx.roll=.8;auto()
   for(let i=1;i<leg;i++){
     step();assert.equal(boats.size,0)
     ctx.state.islands[i].open=true;ctx.state.n++
   }
   step()
   if(leg<4){
     assert.equal(boats.size,0)
     assert.ok(ctx.state.navy.at)
     if(roll===.5)ctx.state.n=4
     else ctx.state.navy.at=0
   }
   if(!boats.size)step()
   step()
   assert.equal(boats.size,1)
   const [spawned]=boats
   assert.ok(Math.hypot(spawned.x-ctx.state.x,spawned.y-ctx.state.y)>=1000)
   ctx.state.x=spawned.x-350;ctx.state.y=spawned.y
   assert.equal([...boats][0].dataset.type,'0'+(index+1))
   for(let i=0;i<200&&frames.size;i++)step()
   assert.equal(frames.size,0,'clash')
   assert.ok(scene.src.endsWith(['small','medium','large'][index]))
   assert.equal(scene.fleesLeft,2)
   const remaining={navy:135,cannons:[0,75,90]}
   scene.settle(won,remaining);scene.settle(won)
   assert.equal(ctx.state.crew.food,won===true?1.2+5*(index+1):1.2)
   assert.equal(ctx.state.coins,won?(index===0?3:8):index===0?0:3)
   if(won==='flee'){
     const [navy]=boats
     const gap=()=>Math.hypot(navy.x-ctx.state.x,navy.y-ctx.state.y)
     assert.equal(ctx.state.navy.flees,1)
     assert.equal(scene.canFlee,true)
     assert.equal(scene.fleesLeft,2)
     assert.ok(Math.abs(gap()-300)<1e-6)
     step(120);assert.ok(Math.abs(gap()-300)<1e-6)
     ctx.state.x++;const before=gap();step(3);assert.ok(gap()<before)
     let previous=scene
     for(let i=0;i<200&&frames.size;i++)step()
     assert.notEqual(scene,previous)
     assert.ok(gap()<=75 && gap()>50, "contact near 75 units")
     assert.deepEqual(scene.remainingHp,remaining)
     assert.equal(scene.canFlee,true)
     assert.equal(scene.fleesLeft,1)
     assert.ok(scene.src.includes('flee=1'))
     const second={navy:90,cannons:[0,60,70]}
     assert.equal(scene.settle('flee',second),'หนีสำเร็จ')
     assert.equal(ctx.state.navy.flees,2)
     assert.ok(Math.abs(gap()-300)<1e-6)
     step(120);assert.ok(Math.abs(gap()-300)<1e-6)
     ctx.state.x++;step(3)
     previous=scene
     for(let i=0;i<200&&frames.size;i++)step()
     assert.notEqual(scene,previous)
     assert.equal(scene.canFlee,false)
     assert.equal(scene.fleesLeft,0)
     assert.ok(scene.src.includes('flee=0'))
     assert.deepEqual(scene.remainingHp,second)
     assert.equal(scene.settle('flee',{navy:10,cannons:[0,0,0]}),undefined)
     assert.equal(ctx.state.navy.flees,2)
     assert.deepEqual(ctx.state.navy.remainingHp,second)
     assert.equal(boats.size,1)
     scene.settle(true)
     assert.equal(ctx.state.navy.remainingHp,undefined)
     assert.equal(ctx.state.navy.flees,undefined)
     assert.equal(ctx.state.navy.done,true)
     assert.equal(boats.size,0)
     continue
   }
   auto();step();assert.equal(boats.size,0);assert.equal(frames.size,0)
 }
 // Map and island progression share the patrol's live save.
 const map=require('./merchant-raid-map.cjs').createMapEnv({start:true})
 const s=ctx.state=map.state,merchant=map.MerchantShip
 Object.assign(s,{order:[0,1,2,3],islands:Array.from({length:4},()=>({count:0})),life:5,ready:true,startedSailing:true})
 map.ctx.RoyalNavy=vm.runInContext('RoyalNavy',ctx)
 const flow=vm.runInNewContext(read('gameplay/island-flow')+'\nIslandFlow',{
   RoyalNavy:map.ctx.RoyalNavy,VoyageClues:{issue(){}},CHEST_SIZE:3,levels:{normal:{}},ChestConfig:{coinsByScore:{}}
 })
 vm.runInContext('Math.random=()=>.9',map.ctx)
 function chest(roll){
   const i=s.n,previous=s.navy
   for(let k=0;k<2;k++){
     assert.equal(flow.submit(s,i,true,true).opened,false)
     assert.equal(s.navy,previous)
   }
   assert.equal(flow.submit(s,i,true,true).opened,true)
   assert.equal(s.navy,undefined)
   assert.equal(boats.size,0)
   assert.ok(flow.depart(s,i))
   ctx.roll=roll;step()
   map.advanceTime(0)
   assert.equal(merchant.__testFleet().length,2)
 }
 function raid(){
   const fleet=merchant.__testFleet()
   fleet.forEach((b,i)=>{
     b.pos={x:s.x+20+60*i,y:s.y};b.route=[{x:2400,y:s.y}];b.hidden=false
   })
   const visitId=fleet[0].visitId
   assert.ok(merchant.openRaid())
   const f=map.getIframe()
   assert.ok(f.finishChase('caught',visitId).ok)
   const claim=()=>f.raidSession.claim({visitId,selectedIds:[f.raidSession.challenge.items[0].id]})
   const before=JSON.stringify(s.navy)
   map.setSaveBehavior('false')
   assert.equal(claim().ok,false)
   assert.equal(JSON.stringify(s.navy),before)
   map.setSaveBehavior('ok')
   assert.ok(claim().saved)
   assert.equal(map.getStats().lastSavedData.navy.at,0)
   f.leave()
   assert.ok(fleet.every(b=>b.fleeing))
   step(2);assert.equal(boats.size,1)
   map.advanceTime(30000);map.advanceTime(60000)
   assert.ok(fleet.every(b=>b.hidden))
   assert.equal(merchant.place().length,0)
 }
 chest(.9);assert.equal(s.navy.leg,4)
 raid();assert.equal(s.navy.leg,1)
 Object.assign(s,map.getStats().lastSavedData)
 auto();step(2);assert.equal(boats.size,1)
 const [target]=boats
 s.x=target.x-350;s.y=target.y
 for(let i=0;i<200&&frames.size;i++)step()
 assert.equal(frames.size,0)
 scene.settle(true)
 assert.ok(s.navy.done)
 auto();step();assert.equal(boats.size,0);assert.equal(frames.size,0)
 s.x=s.y=500
 chest(0);assert.equal(s.navy.leg,2);assert.ok(s.navy.at>0)
 s.navy.at=Date.now()-1;step(2);assert.equal(boats.size,1)
 const [patrol]=boats
 raid();assert.equal(s.navy.leg,2);assert.ok(boats.has(patrol))
 chest(.9);assert.equal(s.navy.leg,4)
 raid();assert.equal(s.navy.leg,3)
 console.log('Merchant Raid 6/6: flee, summon, victory, merchant reset, patrol reroll, repeat summon passed')
 console.log('Spawn, reload, contact and settlement passed')
 console.log('Two flagships: shared frame, staggered paths, facing, 30 Hz, offscreen travel, near and resume passed')
}
checkFleet()
function checkRepair(){
 const assert=require('node:assert/strict'),vm=require('vm')
 const read=f=>fs.readFileSync('outputs/paper-craft/'+f+'.js','utf8')
 function runCase(coins,outcome,hpList,failWrite=false){
   let scene,hudRefreshed=0,brokenRefreshed=0
   const store={map:{},getItem(k){return Object.hasOwn(this.map,k)?this.map[k]:null},
     setItem(k,v){if(failWrite&&k.includes('cannon-hp'))throw Error('quota');this.map[k]=v},
     removeItem(k){delete this.map[k]}}
   function element(){
     return {dataset:{},style:{},classList:{add(){},toggle(){}},append(){},removeAttribute(){},
       cloneNode:element,querySelector:element,querySelectorAll:()=>[],remove(){},
       insertAdjacentHTML(){},setAttribute(){}}
   }
   const ctx=vm.createContext({
     state:{x:1000,y:700,n:1,order:[0],islands:[{open:true}],coins,crew:{food:0},navy:{index:1,leg:1,at:0}},
     land:null,cam:null,performance:{now:()=>0},localStorage:store,URLSearchParams,
     document:{hidden:false,createElementNS:element,querySelector:()=>null,
       getElementById:id=>id==='coinCount'?(hudRefreshed++,{textContent:''}):id==='brokenCannonCount'?(brokenRefreshed++,{textContent:''}):null,
       body:element(),createElement:tag=>tag==='iframe'?(scene=element()):{...element(),showModal(){}}},
     $:element,ship:{...element(),before(){}},window:{addEventListener(){},removeEventListener(){}},
     requestAnimationFrame:()=>1,cancelAnimationFrame(){},safe:()=>true,
     Coast:{offshore:()=>({clear:()=>true,sheltered:()=>false})},
     createSeaRoutes:()=>({prepare(){},visible:()=>true,find:()=>[]}),at(){},pausePlay(){},
     save(){},SaveManager:{write(){return true}},Advanced:{active:false}
   })
   const cfg=['navigation/config','naval/config','navigation/royal-navy-config'].map(read).join('\n')
   const navy=read('navigation/royal-navy').replace('return {start,stageRaid,resetRound,repairInfo,repairCannons,openRepair}','return {start,stageRaid,resetRound,repairInfo,repairCannons,openRepair,openClash(b){clash(b)}}')
   vm.runInContext([cfg,'const location={search:""};',read('core/cannon-status'),read('core/currency-manager'),read('animation'),navy].join('\n'),ctx)
   vm.runInContext('RoyalNavy.openClash({vessel:{remove(){}}})',ctx)
   const msg=scene.settle(outcome,{cannons:hpList})
   return {ctx,scene,msg,store,getHud:()=>hudRefreshed,getBroken:()=>brokenRefreshed}
 }
 // Win with partial + broken cannon: reward food +10, repair costs 2, charges once
 {
   const {ctx,scene,msg}=runCase(6,true,[100,70,0])
   assert.equal(msg,'อาหาร +10')
   assert.equal(ctx.state.crew.food,10)
   assert.deepEqual(JSON.parse(JSON.stringify(scene.repairInfo())),{cannons:[100,70,0],cost:2,coins:6,repaired:false})
   const ok=scene.repairCannons()
   assert.equal(ok.ok,true);assert.equal(ok.coins,4);assert.equal(ctx.state.coins,4)
   assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(CannonStatus.readHp())',ctx)),[100,100,100])
   assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(CannonStatus.read())',ctx)),[])
   const dup=scene.repairCannons()
   assert.equal(dup.ok,false);assert.equal(dup.reason,'already');assert.equal(ctx.state.coins,4)
 }
 // Lose with 6 coins: penalty 5 first -> 1 coin left -> cannot afford cost 3
 {
   const {ctx,scene,msg}=runCase(6,false,[0,0,0])
   assert.equal(msg,'ทอง −5')
   assert.equal(ctx.state.coins,1)
   assert.equal(scene.repairInfo().cost,3)
   assert.equal(scene.repairInfo().coins,1)
   const res=scene.repairCannons()
   assert.equal(res.ok,false);assert.equal(res.reason,'insufficient')
   assert.equal(ctx.state.coins,1)
   assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(CannonStatus.read())',ctx)),['left','center','right'])
 }
 // Storage write failure after coin debit refunds coins atomically
 {
   const {ctx,scene,store}=runCase(6,true,[100,100,100])
   store.setItem=(k,v)=>{if(k.includes('cannon-hp'))throw Error('quota');store.map[k]=v}
   const ctx2=runCase(6,true,[50,100,100])
   ctx2.store.setItem=(k,v)=>{if(k.includes('cannon-hp'))throw Error('quota');ctx2.store.map[k]=v}
   const res=ctx2.scene.repairCannons()
   assert.equal(res.ok,false);assert.equal(res.reason,'storage-failed')
   assert.equal(ctx2.ctx.state.coins,6)
   assert.equal(res.coins,6)
 }
 console.log('Repair settlement, insufficient coins, double-debit guard and storage refund passed')
 // Pirate Map repair: uses state.navy.remainingHp.cannons, preserves navy HP & flees, no win/lose title
 {
   let saved=0,hudRefreshed=0,brokenRefreshed=0
   const store={map:{},getItem(k){return Object.hasOwn(this.map,k)?this.map[k]:null},
     setItem(k,v){this.map[k]=v},removeItem(k){delete this.map[k]}}
   const domNodes={}
   function dnode(id){
     return domNodes[id]??={id,children:[],open:false,disabled:false,hidden:false,textContent:'',innerHTML:'',dataset:{},className:'',style:{},
       append(...kids){this.children.push(...kids)},replaceChildren(){this.children=[]},
       setAttribute(k,v){this[k]=v},querySelector(){return null},showModal(){this.open=true},close(){this.open=false}}
   }
   for(const id of ['repairDialog','repairTitle','repairReward','repairList','repairCost','repairCoins','repairNote','confirmRepairBtn','skipRepairBtn'])dnode(id)
   const ctx=vm.createContext({
     state:{x:1000,y:700,n:1,order:[0],islands:[{open:true}],coins:6,crew:{food:0},
       navy:{index:1,leg:1,at:0,flees:1,remainingHp:{navy:120,cannons:[100,60,80]}}},
     land:null,cam:null,performance:{now:()=>0},localStorage:store,URLSearchParams,
     document:{hidden:false,createElementNS:dnode,querySelector:()=>null,
       getElementById:id=>id==='coinCount'?(hudRefreshed++,{textContent:''}):id==='brokenCannonCount'?(brokenRefreshed++,{textContent:''}):domNodes[id]||null,
       body:dnode('body'),createElement:tag=>dnode(Symbol())},
     $:dnode,ship:{...dnode('ship'),before(){}},window:{addEventListener(){},removeEventListener(){}},
     requestAnimationFrame:()=>1,cancelAnimationFrame(){},safe:()=>true,
     Coast:{offshore:()=>({clear:()=>true,sheltered:()=>false})},
     createSeaRoutes:()=>({prepare(){},visible:()=>true,find:()=>[]}),at(){},pausePlay(){},
     save(){saved++},SaveManager:{write(){saved++;return true}},Advanced:{active:false}
   })
   const cfg=['navigation/config','naval/config','navigation/royal-navy-config'].map(read).join('\n')
   vm.runInContext([cfg,'const location={search:""};',read('core/cannon-status'),read('core/currency-manager'),read('ui/cannon-repair'),read('animation'),read('navigation/royal-navy')].join('\n'),ctx)
   const beforeInfo=JSON.parse(vm.runInContext('JSON.stringify(RoyalNavy.repairInfo())',ctx))
   assert.deepEqual(beforeInfo,{cannons:[100,60,80],cost:1,coins:6,repaired:false})
   assert.equal(vm.runInContext('RoyalNavy.openRepair()',ctx),true)
   assert.equal(domNodes.repairDialog.open,true)
   assert.equal(domNodes.repairTitle.textContent,'ซ่อมปืนใหญ่')
   assert.equal(domNodes.repairReward.hidden,true)
   assert.equal(domNodes.repairCost.textContent,'1')
   assert.equal(domNodes.repairCoins.textContent,'6')
   assert.deepEqual(domNodes.repairList.children.map(c=>c.dataset.status),['ok','damaged','damaged'])
   // Cancel keeps everything intact
   domNodes.skipRepairBtn.onclick()
   assert.equal(domNodes.repairDialog.open,false)
   assert.equal(ctx.state.coins,6)
   assert.deepEqual(JSON.parse(JSON.stringify(ctx.state.navy.remainingHp.cannons)),[100,60,80])
   // Reopen and confirm repair: syncs remainingHp.cannons, preserves navy HP & flees
   assert.equal(vm.runInContext('RoyalNavy.openRepair()',ctx),true)
   domNodes.confirmRepairBtn.onclick()
   assert.equal(domNodes.repairDialog.open,false)
   assert.equal(ctx.state.coins,5)
   assert.equal(ctx.state.navy.remainingHp.navy,120)
   assert.equal(ctx.state.navy.flees,1)
   assert.deepEqual(JSON.parse(JSON.stringify(ctx.state.navy.remainingHp.cannons)),[100,100,100])
   assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(CannonStatus.readHp())',ctx)),[100,100,100])
   assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(CannonStatus.read())',ctx)),[])
   assert.ok(saved>0&&hudRefreshed>0&&brokenRefreshed>0)
   console.log('Pirate Map repair dialog, encounter sync and preserve-navy/flees passed')
 }
}
checkRepair()
function checkShore(){
 const assert=require('node:assert/strict'),vm=require('vm')
 const coast=vm.runInNewContext(fs.readFileSync('outputs/paper-craft/navigation/coast.js','utf8')+';Coast')
 const island={x:800,y:700,s:1}
 coast.prepare({getTotalLength:()=>200*Math.PI,getPointAtLength:d=>({x:100*Math.cos(d/100),y:100*Math.sin(d/100)})},[island],1470)
 const zone=coast.offshore([island],100,1470)
 assert.equal(zone.sheltered(1000,700,100),true)
 assert.equal(zone.sheltered(1001,700,100),false)
 assert.equal(zone.clear(999,700),false)
 assert.equal(zone.clear(1005,700),true)
 console.log('100 shelter, 100 navy clearance passed')
}
checkShore()
if(process.argv.includes('--logic-only'))return
const folder=fs.mkdtempSync(path.resolve('temp/navy-')),file=path.join(folder,'test.html')
const html=require('./browser-fixture.cjs')().replace('<title>','<base href="../../outputs/paper-craft/"><title>')
fs.writeFileSync(file,html.replace('if(state)init();else chooseLevel();',`
try{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 GameRandom.reset(777)
 state=fresh('normal');state.ready=true;state.x=1100;state.y=720;init()
 cam=null; // Test the full map independently of viewport culling.
 const frames=new Map();let n=0
 window.requestAnimationFrame=fn=>{frames.set(++n,fn);return n}
 window.cancelAnimationFrame=id=>frames.delete(id)
 RoyalNavy.start([medium_royal_navy]);RoyalNavy.start([medium_royal_navy])
 const bands=$('shallows').children
 check(bands.length===state.islands.length,'shallow bands')
 state.islands.forEach((o,i)=>check(Math.abs(Number(bands[i].getAttribute('stroke-width'))*o.s/2-shallowWaterDistance)<1e-6,'shallow width'))
 const shore=$('shore'),samples=[]
 for(const island of state.islands)for(let d=0;d<shore.getTotalLength();d+=3){
   const p=shore.getPointAtLength(d)
   samples.push({x:island.x+p.x*island.s,y:island.y+p.y*island.s})
 }
 Object.assign(state,Coast.dock(state.islands[0]))
 const boat=$('royalNavy'),orig=JSON.stringify(state)
 check(document.querySelectorAll('#royalNavy').length===1&&frames.size===1,'duplicate')
 let now=performance.now(),prev,full=0
 function step(){
   const fn=frames.get(n);frames.delete(n);fn(now+=50)
 }
 for(let i=0;i<1500;i++){
   step()
   const {e:x,f:y}=boat.transform.baseVal.getItem(0).matrix
   if(!i)check(Math.hypot(x-state.x,y-state.y)>=1000,'spawn distance')
   check(safe(x,y),'grounding')
   check(samples.every(p=>(p.x-x)**2+(p.y-y)**2>=shallowWaterDistance**2),'too close')
   if(prev){
     const d=Math.hypot(x-prev.x,y-prev.y)
     check(d<=7.501,'speed')
     if(d>7.49)full++
   }
   prev={x,y}
 }
 check(full>1350,'travel '+full)
 check(orig===JSON.stringify(state),'player changed')
 check(getComputedStyle(boat.querySelector('.bowWash > g')).animationName==='bowBreak','bow')
 check(getComputedStyle(boat.querySelector('.navyFoam > *')).animationName==='sternFoam','stern')
 check(boat.querySelectorAll('use').length===2,'waves')
 land={};step();check(boat.style.display==='none','ashore')
 land=null;step();check(!boat.style.display,'resume')
 document.title='Navy PASS '+full
}catch(e){document.title=e.stack}
`))
const output=execFileSync(process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--disable-gpu','--no-first-run','--disable-background-networking','--user-data-dir='+path.join(folder,'profile'),'--dump-dom',require('url').pathToFileURL(file).href],{encoding:'utf8',windowsHide:true,maxBuffer:2e7,timeout:30000,stdio:['ignore','pipe','ignore']})
const title=output.match(/<title>([\s\S]*?)<\/title>/)?.[1]
console.log(title)
if(!title?.startsWith('Navy PASS'))process.exitCode=1
