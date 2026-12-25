const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const source=require('./load-questions.cjs')()+['art/clock','ui/quiz-ui'].map(f=>fs.readFileSync('outputs/paper-craft/'+f+'.js','utf8')).join('\n')
vm.runInNewContext(source+`
const state={crew:{log:{},round:1,history:[]}}
GameRandom.reset(55)
const kinds=new Set(),flags=new Set(),modes=new Set()
for(const difficulty of ['easy','normal','hard']){
 for(let i=0;i<800;i++){
   const q=QuestionEngine.generate({category:'clock',difficulty})
   assert(q.clock&&QuestionValidator.valid(q))
   assert.equal(hasImageChoices(q),q.end===undefined)
   renderQuestionPicture(null,q)
   kinds.add(q.kind)
   assert(!QuestionValidator.valid({...q,k:(q.k+1)%4}))
   if(q.q.includes('เคารพธงชาติ')){
     assert.equal(q.start,q.q.includes('ตอนเช้า')?8:18)
     flags.add(q.start)
   }
   const h=q.start+(q.hourChanges?.[0]||0)+(q.hourChanges?.[1]||0)
   const target=q.end===undefined?h:q.end-h
   if(q.end!==undefined){
     assert(!q.q.includes('เข็มสั้น'))
     assert(q.a.every(v=>/^\\d+$/.test(v)))
     assert.equal(Number(q.a[q.k]),target)
     continue
   }
   if(['closing','leaveBeforeClose','dinner'].includes(q.kind)){
     if(q.rule==='by'){
       const arrival=q.hours[q.k]+q.journey
       modes.add(q.kind+(arrival===q.start?'exact':'early'))
       assert(q.hours.every((v,i)=>i===q.k||v+q.journey>q.start))
     }else{
       modes.add(q.kind+'deadline')
       assert(q.q.endsWith('ต้องออกจากบ้านก่อนเวลาใด'))
       assert.equal(q.hours[q.k]+q.hourChanges.reduce((sum,n)=>sum-n,0),q.start)
     }
   }
   const faces=q.a.map((a,j)=>ClockArt.choice(q,j))
   assert.equal(new Set(faces).size,4)
   if(q.rule){
     const hits=q.hours.map(t=>t+(q.journey||0)).map(t=>q.rule==='by'?t<=q.start:['late','flagAfter'].includes(q.kind)?t>q.start:t<q.start)
     assert.equal(hits.filter(Boolean).length,1)
     assert(hits[q.k])
   }else assert(h>=6)
   for(const [j,a] of q.a.entries()){
     if(q.end===undefined){
       assert(q.hours[j]>=6)
       if(q.views[j]===5)assert.equal(q.hours[j],17)
     }
     assert.equal(QuestionEngine.grade(q,a).ok,q.rule?j===q.k:q.views[j]===(target%12||12))
     assert(faces[j].includes('rotate('+q.views[j]*30+')" stroke-width="6"'))
   }
 }
}
assert.equal(modes.size,9)
assert.equal(kinds.size,13)
assert.equal(flags.size,2)
`,{assert,console})
console.log('2400 clock questions across 13 variants passed')
