const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const source=require('./load-questions.cjs')()+fs.readFileSync('outputs/paper-craft/gameplay/catalog.js','utf8')+fs.readFileSync('outputs/paper-craft/core/config.js','utf8')
let stored=null
const localStorage={getItem:()=>stored,setItem:(_,data)=>stored=data}
vm.runInNewContext(source+`
const state={crew:{log:{},round:2,history:[]},theme:[[Skill.cube,Skill.mirror]]}
GameRandom.reset(516)
const opts=QuestionSettings
for(const skill of activeSkillIds){
 const config=opts.get(skill)
 assert.deepEqual(config.levels,[1,2,3])
 assert.equal(config.master,true)
 opts.toggleMaster(skill)
 assert.equal(opts.enabledSkills().includes(skill),false)
 assert.equal(QuestionEngine.generate(skill),null)
 assert.deepEqual(config.levels,[1,2,3])
 opts.toggleMaster(skill)
 assert(opts.toggle(skill,1))
 assert.equal(opts.nearest(skill,1),2)
 assert(opts.toggle(skill,3))
 assert(opts.toggle(skill,2))
 assert.equal(config.master,true)
 assert.equal(opts.enabled(skill),false)
 assert.equal(QuestionEngine.generate(skill),null)
 assert.equal(opts.nearest(skill,2),null)
 assert(opts.toggle(skill,2))
 progress(skill).miss.push({id:bank[skill][0].id,round:1})
 assert.equal(QuestionEngine.generate(skill).level,2)
 for(const difficulty of ['easy','normal','hard']){
   const q=QuestionEngine.generate({category:skill,difficulty})
   assert.equal(q.skill,skill)
   assert.equal(q.level,2)
 }
 assert.equal(config.negation,skill===Skill.shadow)
 if(!opts.supports(skill,'reversible')){
   opts.setReverse(skill,true)
   assert.equal(config.reversible,false)
   continue
 }
 assert.equal(config.reversible,[Skill.perspective,Skill.backView,Skill.boxCount,Skill.waterChange,Skill.overlay,Skill.equivalence,Skill.complexEquivalence].includes(skill))
 for(const enabled of [true,false]){
   opts.setReverse(skill,enabled)
   let reversed=0
   for(let i=0;i<100;i++){
     const q=QuestionEngine.generate(skill)
     assert(QuestionValidator.valid(q))
     if(q.reverse||q.fromBack)reversed++
     if(q.cube&&q.reverse){
       const matches=q.nets.map(net=>CubeQuiz.rotations(CubeQuiz.fold(q.above,q.below)).filter(r=>r.ids.map(j=>net[j]).join()===q.views[q.k].join()).length)
       assert.equal(matches.join(),[0,1,2,3].map(i=>Number(i===q.k)).join())
     }
   }
   assert(enabled?reversed>0&&reversed<100:reversed===0)
 }
 opts.setReverse(skill,true)
}
for(let i=0;i<200;i++){
 const qs=QuestionEngine.generateChest(0)
 assert.equal(qs.length,5)
 assert(qs.every(q=>!q.parts||opts.supports(q.skill,'series')))
 assert(qs.every(q=>q.level===2&&QuestionValidator.valid(q)))
}
assert(opts.save())
`,{assert,localStorage,console})
vm.runInNewContext(source+`
assert(QuestionSettings.get(Skill.cube).reversible)
assert.deepEqual(QuestionSettings.get(Skill.cube).levels,[2])
`,{assert,localStorage})
console.log('32 category filters, eleven reverse modes, saved settings and 200 chests OK')
const game=vm.createContext({assert,localStorage,console})
vm.runInContext(source+`
const state={crew:{log:{},round:3,history:[]},theme:[[Skill.mirror,Skill.cube]]}
GameRandom.reset(888)
const first=QuestionEngine.generateChest(0)
assert(first.every(q=>q.level===2))
`,game)
for(let offset=0;offset<3;offset++){
 game.offset=offset
 stored=vm.runInContext(`JSON.stringify(Object.fromEntries(activeSkillIds.map(s=>[s,{levels:[1+(s+offset)%3]}])))`,game)
 vm.runInContext(`{
   const allowed=q=>q.level===1+(q.skill+offset)%3
   const seen=new Set()
   for(let i=0;i<100;i++){
     state.theme[0]=shuffle(activeSkillIds).slice(0,2)
     const group=QuestionEngine.generateChest(0)
     assert(group.length===5&&group.every(allowed))
     group.forEach(q=>seen.add(q.skill))
   }
   assert.equal(seen.size,activeSkillIds.length)
   assert(first.every(q=>q.level===2))
   assert(QuestionEngine.generate({category:'mirror',series:true}).every(allowed))
   assert(QuestionEngine.generate({category:'listeningSeries',series:true}).every(allowed))
 }`,game)
}
console.log('Live settings across all skills, 300 more chests and retained prior questions OK')

vm.runInContext(`
const settings=QuestionSettings
for(const id of activeSkillIds)for(const n of settings.get(id).levels.slice())settings.toggle(id,n)
assert.deepEqual(QuestionEngine.generateChest(0),[])
for(const id of activeSkillIds){
 assert(!settings.enabled(id))
 assert.equal(QuestionEngine.generate({category:id,series:true}),null)
 settings.toggle(id,2)
 for(let i=0;i<20;i++){
   const qs=QuestionEngine.generateChest(0)
   assert.equal(qs.length,5)
   assert(qs.every(q=>id===Skill.listeningSeries?q.parts===5:!q.parts))
   assert(qs.every(q=>q.skill===id&&q.level===2&&QuestionValidator.valid(q)))
 }
 settings.toggle(id,2)
}
`,game)
vm.runInNewContext(source+`
assert.equal(QuestionSettings.enabledSkills().length,0)
QuestionSettings.toggle(Skill.shadow,3)
QuestionSettings.setNegation(Skill.shadow,false)
QuestionSettings.setReverse(Skill.cube,true)
`,{assert,localStorage})
vm.runInNewContext(source+`
assert.deepEqual(QuestionSettings.enabledSkills(),[Skill.shadow])
assert.equal(QuestionSettings.get(Skill.shadow).negation,false)
assert.equal(QuestionSettings.get(Skill.cube).reversible,true)
`,{assert,localStorage})
console.log('All disabled, 640 single-category chests, auto-save and reload OK')

stored=null
vm.runInNewContext(source+`
const state={crew:{log:{},round:1,history:[]},theme:[[Skill.pattern,Skill.direction]]}
const config=QuestionSettings
GameRandom.reset(102)
for(const [mode,weights] of Object.entries({easy:[60,40,0],normal:[20,60,20],hard:[0,40,60]})){
 state.difficulty=mode
 assert.deepEqual(config.weights(mode),weights)
 const counts=[0,0,0]
 const frequency=new Map(activeSkillIds.map(id=>[id,0]))
 for(let i=0;i<1000;i++){
   const qs=QuestionEngine.generateChest(0)
   assert.equal(qs.length,5)
   qs.forEach(q=>{
     counts[q.level-1]++
     frequency.set(q.skill,frequency.get(q.skill)+1)
     if(q.overlay)assert.equal(q.side,q.level===3?4:3)
   })
 }
 const hits=[...frequency.values()]
 console.log(mode,counts,Math.min(...hits),Math.max(...hits))
 assert(hits.every(n=>n>110&&n<290))
 counts.forEach((n,i)=>assert(weights[i]?Math.abs(n/50-weights[i])<4:n===0))
 config.setMix(mode,100)
 for(let i=0;i<30;i++)assert(QuestionEngine.generateChest(0).every(q=>q.level===['easy','normal','hard'].indexOf(mode)+1))
 config.setMix(mode,0)
 assert.equal(config.weights(mode)[['easy','normal','hard'].indexOf(mode)],0)
}
assert.equal(config.mixStep,10)
config.setMix('normal',100)
config.toggle(Skill.clock,2)
assert.equal(new Set(Array.from({length:100},()=>config.mixedLevel(Skill.clock,'normal'))).size,2)
config.setMix('normal',68)
state.theme[0]=[Skill.clock]
for(const [mode,level] of [['easy',3],['hard',1]]){
 state.difficulty=mode
 config.setMix(mode,100)
 config.toggle(Skill.clock,4-level)
 const clocks=Array.from({length:100},()=>QuestionEngine.generateChest(0)).flat().filter(q=>q.skill===Skill.clock)
 assert(clocks.length>0&&clocks.every(q=>q.level===level))
 config.toggle(Skill.clock,4-level)
}
`,{assert,localStorage,console})
vm.runInNewContext(source+`
assert.deepEqual(QuestionSettings.weights('normal'),[15,70,15])
assert.deepEqual(QuestionSettings.weights('hard'),[0,0,100])
`,{assert,localStorage})

// Shipped values must survive refresh and stay separate from per-machine overrides.
{
 let data=JSON.stringify({mix:{easy:80,normal:'invalid'}})
 const ctx=vm.createContext({assert,localStorage:{
   getItem:()=>data,setItem:(_,next)=>{data=next}
 }})
 vm.runInContext(source+`
   assert.equal(QuestionSettings.weights('easy')[0],80)
   assert.equal(QuestionSettings.weights('normal')[1],QuestionDefaults.mix.normal)
   const original=QuestionDefaults.mix.easy
   QuestionSettings.setMix('easy',20)
   assert.equal(QuestionDefaults.mix.easy,original)
   assert.equal(QuestionSettings.weights('easy')[0],20)
 `,ctx)
 data=null
 vm.runInContext(`
   QuestionSettings.refresh()
   assert.equal(QuestionSettings.weights('easy')[0],QuestionDefaults.mix.easy)
 `,ctx)
}
