const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const src=require('./load-questions.cjs')()+['art/analogy','ui/quiz-ui'].map(f=>fs.readFileSync('outputs/paper-craft/'+f+'.js','utf8')).join('\n')
vm.runInNewContext(src+`
const state={crew:{log:{},round:1,history:[]}},id=Skill.analogy
GameRandom.reset(56)
QuestionSettings.setReverse(id,true)
QuestionSettings.setNegation(id,true)
assert.equal(QuestionSettings.get(id).reversible,false)
assert.equal(QuestionSettings.get(id).negation,false)
assert(!QuestionSettings.supports(id,'reversible')&&!QuestionSettings.supports(id,'negation'))
const rules=new Set()
for(const difficulty of ['easy','normal','hard']){
 for(let i=0;i<800;i++){
   const q=JSON.parse(JSON.stringify(QuestionEngine.generate({category:id,difficulty})))
   assert(q.analogy&&hasImageChoices(q)&&QuestionValidator.valid(q))
   assert(!QuestionValidator.valid({...q,k:(q.k+1)%4}))
   rules.add(q.rule)
   const [a,b,c]=q.grid
   const correct=q.views.filter(([x,y,z])=>{
     if(q.type==='line')return x===c[0]&&y===c[1]&&z===0
     if(q.type==='arrow')return x===(c[0]+b[0]-a[0]+4)%4&&y===c[1]&&z===b[2]
     return x===c[Number(a[0]!==b[0])]&&y===c[Number(a[0]===b[0])]&&z===b[2]
   })
   assert.deepEqual(correct,[q.views[q.k]])
   assert.equal(new Set(q.views.map((_,j)=>AnalogyArt.choice(q,j))).size,4)
   for(const a of shuffle(q.a))assert.equal(QuestionEngine.grade(q,a).ok,a===q.a[q.k])
 }
}
assert.equal(rules.size,7)
`,{assert,console})
console.log('2400 analogy questions, 7 rules, unique SVG choices and disabled features passed')
