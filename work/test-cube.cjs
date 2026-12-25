const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync('outputs/paper-craft/'+f,'utf8')
const pick=a=>a[Math.floor(Math.random()*a.length)],shuffle=a=>a.slice().sort(()=>Math.random()-.5)
const {CubeQuiz:quiz,QuizIcons:icons,CubeArt:art}=vm.runInNewContext(read('art/quiz-icons.js')+read('questions/generators/cube.js')+read('art/cube.js')+';({CubeQuiz,QuizIcons,CubeArt})',{shuffle,pick})
// Independently enumerate rotations from two 90-degree movements of a physical box.
for(let a=0;a<4;a++)for(let b=0;b<4;b++){
 const queue=[[4,0,1,5,2,3]],seen=new Set()
 while(queue.length){
   const [u,f,r,d,k,l]=queue.shift(),key=[u,f,r].join()
   if(seen.has(key))continue
   seen.add(key);queue.push([k,u,r,f,d,l],[u,r,k,d,l,f])
 }
 const faces=quiz.fold(a,b),views=quiz.rotations(faces)
 assert.equal(views.length,24)
 for(const {ids,turns} of views){
   assert(seen.delete(ids.join()))
   assert(turns.every(n=>n>=0&&n<=3))
   // Both printed edges of each face must agree with its orientation.
   const [u,f,r]=ids.map(i=>faces[i].n)
   const basis=[[r,f],[r,-u],[-f,-u]]
   ids.forEach((id,i)=>{
     const [x,y]=basis[i]
     assert.equal(-faces[id].u,[y,-x,-y,x][turns[i]])
   })
 }
 assert.equal(seen.size,0)
}
const state={}
for(let i=0;i<3000;i++){
 const prev=state.lastCube||[]
 const q=quiz.draw({level:i%3+1},state)
 assert(state.lastCube.every(n=>!prev.includes(n)))
 assert.equal(new Set(q.stickers).size,6)
 assert.equal(new Set(q.a).size,4)
 assert(q.stickers.every(s=>icons.shape(s)))
 const valid=quiz.rotations(quiz.fold(q.above,q.below))
 q.views.forEach((v,j)=>{assert.equal(valid.some(x=>x.ids.join()===v.join()),q.k===j);assert(!art.choice(q,j).includes('undefined'))})
}
console.log('16 nets x 24 rotations, 3000 questions passed')
