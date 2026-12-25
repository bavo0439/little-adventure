const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const source=require('./load-questions.cjs')()+['art/water-level','ui/quiz-ui'].map(f=>fs.readFileSync('outputs/paper-craft/'+f+'.js','utf8')).join('\n')
vm.runInNewContext(source+`
const state={crew:{log:{},round:1,history:[]}}, id=Skill.waterLevel
GameRandom.reset(55)
assert.equal(QuestionSettings.global[id].negationSupport,false)
assert.equal(QuestionSettings.report().find(row=>row.category===skills[id]).negationSupport,false)
for(const rev of [true,false])for(const neg of [true,false]){
 QuestionSettings.setReverse(id,rev)
 QuestionSettings.setNegation(id,neg)
 const modes=new Set()
 for(const difficulty of ['easy','normal','hard'])for(let i=0;i<400;i++){
   const q=JSON.parse(JSON.stringify(QuestionEngine.generate({category:id,difficulty})))
   assert(q.waterLevel&&QuestionValidator.valid(q)&&hasImageChoices(q))
   assert(!QuestionValidator.valid({...q,k:(q.k+1)%4}))
   assert(!q.reverse||rev)
   assert.equal(q.negation,false)
   modes.add([q.reverse,q.negation,q.high,q.remove,q.size].join())
   assert.equal(new Set(q.views.map((v,i)=>WaterLevelArt.choice(q,i))).size,4)
   const levels=q.views.map(v=>{
     assert(q.size?v.n===1:v.r===q.views[0].r)
     const change=4*Math.PI*v.r**3*v.n/3/(Math.PI*(v.w/2)**2)
     return v.base+change*(q.remove?-1:1)*(q.reverse?-1:1)
   })
   const target=(q.high?Math.max:Math.min)(...levels)
   assert.equal(levels.filter(v=>v===target).length,1)
   for(const a of shuffle(q.a))assert.equal(QuestionEngine.grade(q,a).ok,levels[q.a.indexOf(a)]===target)
 }
 assert.equal(modes.size,8*(rev?2:1))
}
`,{assert,console})
console.log('4800 water level questions passed')
