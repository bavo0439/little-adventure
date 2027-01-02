const vm=require('node:vm')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const load=require('./load-questions.cjs')
const read=f=>fs.readFileSync('outputs/paper-craft/'+f,'utf8')
const warnings=[]
const ctx=vm.createContext({assert,console:{warn:(...args)=>warnings.push(args)}})
vm.runInContext(load()+read('gameplay/catalog.js')+read('core/config.js')+read('gameplay/progression.js')+`
let state
function reset(){
 GameRandom.reset(421)
 state={crew:{round:1,log:{},history:[]},theme:[[Skill.memory,Skill.direction]]}
}
reset()
assert.equal(activeSkillIds.length,32)
assert(!activeSkillIds.includes(3))
assert.throws(()=>QuestionEngine.generate('observation'))
assert.throws(()=>QuestionEngine.generate(3))
function equip(){}
state.theme=[[3,Skill.direction]]
state.islands=[{count:1,correctCount:1,questions:[{skill:3},{skill:3,level:2}],replays:{question1:true}},{}]
crewInit()
assert.equal(state.theme[0][0],Skill.comparison)
assert.equal(state.islands[0].questions[0].skill,3)
assert.equal(state.islands[0].correctCount,1)
assert.equal(state.islands[0].questions[1].skill,Skill.comparison)
assert.equal(state.islands[0].questions[1].level,2)
assert(!state.islands[0].replays.question1)
reset()
assert.equal(bank.flat().length,371)
for(const slot of [Skill.classification,Skill.relationship,Skill.sequence,Skill.causeEffect,Skill.listening]){
 assert.deepEqual(bank[slot].slice(25).map(q=>q.level),[1,1,2,2,3,3])
}
for(const [id,slot] of Object.entries(Skill)){
 const entry=QuestionRegistry.get(id)
 assert.equal(entry,QuestionRegistry.get(slot))
 for(const base of bank[slot]){
   const result=entry.draw(base,state)
   assert(QuestionValidator.valid(result),base.id)
   assert.equal(result.id,base.id)
 }
 for(const difficulty of ['easy','normal','hard']){
   const options={category:id,difficulty}
   const expected=['easy','normal','hard'].indexOf(difficulty)+1
   for(let i=0;i<40;i++){
     const q=QuestionEngine.generate(options)
     assert.equal(q.skill,slot)
     assert.equal(q.level,expected)
     assert(QuestionEngine.grade(q,q.a[q.k]).ok)
     assert(!QuestionEngine.grade(q,q.a[q.k],'✕','◯').ok)
     assert(!QuestionEngine.grade(q,q.a[(q.k+1)%4],'◯','◯').ok)
     assert(!QuestionValidator.valid({...q,k:5}))
     assert(!QuestionValidator.valid({...q,a:['a','b','c','a']}))
     if(entry.series){
       const set=QuestionEngine.generate({...options,series:true})
       assert(QuestionValidator.series(set))
       assert(set.every((item,i)=>item.part===i+1&&item.level===expected))
       assert(!QuestionValidator.series([set[0],set[0]]))
     }
   }
 }
}
function sample(){
 reset()
 const set=QuestionEngine.generate({category:'perspective',series:true,count:5,difficulty:'hard'})
 assert.equal(new Set(set.map(q=>q.d)).size,5)
 return JSON.stringify([set,QuestionEngine.generateChest(0)])
}
assert.equal(sample(),sample())
for(let i=0;i<500;i++){
 const chest=QuestionEngine.generateChest(0)
 assert.equal(chest.length,5)
 assert(chest.every(QuestionValidator.valid))
 assert(chest.every(q=>activeSkillIds.includes(q.skill)))
 const parts=chest.filter(q=>q.parts)
 if(parts.length){
   assert.equal(chest.indexOf(parts.at(-1))-chest.indexOf(parts[0]),parts.length-1)
   assert(QuestionValidator.series(parts))
 }
}
`,ctx)
assert.deepEqual(warnings,[])
vm.runInContext(`
const entry=QuestionRegistry.get('pattern')
entry.draw=()=>({q:'malformed',a:['1','1'],k:1})
assert(QuestionValidator.valid(QuestionEngine.generate('pattern')))
`,ctx)
assert.equal(warnings.length,1)
console.log('32 skills, all 371 templates, graded options, repeatable seed, series, chests and fallback OK')
