const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const src=require('./load-questions.cjs')()+['quiz-icons','complex-equivalence'].map(n=>fs.readFileSync('outputs/paper-craft/art/'+n+'.js','utf8')).join('\n')
const state={crew:{round:1,log:{},history:[]}}
const {engine,art,validator,icons}=vm.runInNewContext(src+'\nGameRandom.reset(318);({engine:QuestionEngine,art:ComplexEquivalenceArt,validator:QuestionValidator,icons:QuizIcons})',{state,block:()=>({})})
const seen=new Set()
for(const difficulty of ['easy','normal','hard']){
 const counts=new Map(),reverseKinds=new Set()
 for(let i=0;i<2000;i++){
   const q=engine.generate({category:'complexEquivalence',difficulty})
   assert(validator.valid(JSON.parse(JSON.stringify(q))))
   assert(art.canAnimate(q))
   assert(!art.canAnimate({...q,k:(q.k+1)%4}))
   assert.equal(q.q,'หนักเท่ากับภาพใด')
   const [a,m,b,n]=q.row
   if(q.reverse){
     assert(q.options[q.k][0]>0)
     reverseKinds.add(q.options[q.k][1]>0)
   }
   const key=[a,b,q.reverse].join()
   counts.set(key,(counts.get(key)||0)+1)
   for(const [id] of q.items){
     assert(icons.shape(id))
     seen.add(id)
   }
   const mass=([x,y,z])=>x*m/a+y+z*b/n
   assert.equal(q.options.filter(v=>Math.abs(mass(v)-mass(q.target))<1e-8).length,1)
   assert(q.options.some(v=>v[1]&&v[q.reverse?0:2]))
   assert(q.target[q.reverse?2:0]>0)
   q.options.forEach((v,j)=>{
     assert.equal(v[q.reverse?2:0],0)
     assert.equal(engine.grade(q,q.a[j]).ok,Math.abs(mass(v)-mass(q.target))<1e-8)
     assert(!art.choice(q,j).includes('undefined'))
   })
   assert(!validator.valid({...q,k:(q.k+1)%4}))
   assert.equal(art.render({},q).innerHTML.match(/<svg/g).length,3)
 }
 assert.equal(reverseKinds.size,2)
 assert.equal(counts.size,8)
 for(const n of counts.values())assert(n>180&&n<320)
}
assert.equal(seen.size,14)
console.log('6000 complex equivalence questions, both directions, 14 icons and grading OK')
