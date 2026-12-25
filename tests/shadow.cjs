const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const source=require('./load-questions.cjs')()+['art/animals','art/shadow','ui/quiz-ui'].map(f=>fs.readFileSync('outputs/paper-craft/'+f+'.js','utf8')).join('\n')
let stored=null
const env={assert,console,localStorage:{getItem:()=>stored,setItem:(_,s)=>stored=s}}
vm.runInNewContext(source+`
const state={crew:{log:{},round:1,history:[]}}
GameRandom.reset(93)
const id=Skill.shadow
assert.equal(QuestionSettings.get(id).negation,true)
assert.equal(QuestionSettings.get(id).reversible,false)
for(const s of activeSkillIds){
 if(s===id)continue
 assert.equal(QuestionSettings.get(s).negation,false)
 QuestionSettings.setNegation(s,true)
 assert.equal(QuestionSettings.get(s).negation,s===Skill.equivalence)
}
for(const enabled of [true,false]){
 QuestionSettings.setNegation(id,enabled)
 for(const difficulty of ['easy','normal','hard']){
   let negatives=0
   const layouts=new Set()
   for(let i=0;i<400;i++){
     const q=JSON.parse(JSON.stringify(QuestionEngine.generate({category:'shadow',difficulty})))
     assert.equal(q.skill,id)
     assert(hasImageChoices(q)&&QuestionValidator.valid(q))
     assert(!QuestionValidator.valid({...q,k:(q.k+1)%4}))
     const negative=q.q.includes('ไม่อยู่')
     negatives+=Number(negative)
     const ids=q.shadow.map(p=>p.id)
     layouts.add(JSON.stringify(q.shadow))
     assert.equal(new Set(q.choices).size,4)
     assert.equal(q.choices.filter(x=>ids.includes(x)).length,negative?3:1)
     for(const [j,value] of q.a.entries()){
       assert.equal(QuestionEngine.grade(q,value).ok,negative!==ids.includes(q.choices[j]))
       assert(!ShadowArt.choice(q,j).includes('undefined'))
     }
   }
   assert.equal(negatives,enabled?200:0)
   assert(layouts.size>390)
 }
}
assert(QuestionSettings.save())
`,{...env})
vm.runInNewContext(source+';assert.equal(QuestionSettings.get(Skill.shadow).negation,false)',{...env})
console.log('2400 shadow questions, negation balance, persisted settings, SVG choices and grading OK')
