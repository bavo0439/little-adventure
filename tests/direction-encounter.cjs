const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync('outputs/paper-craft/'+f+'.js','utf8')
for(const difficulty of ['easy','normal','hard'])for(const path of ['win','retry','miss','lost']){
 const state={difficulty,life:path==='lost'?1:3,compasses:5,n:1,order:[0,1,2],routes:[{},{text:'test'}],skyClues:['moon','north']}
 const island={}
 let cb,quiz,landed=0,lost=0,gifts=0
 const noop=()=>{}
 const ctx={state,save:noop,hint:noop,speak:noop,guardian:noop,button:noop,
   gate:{querySelector:()=>({before:noop})},$:()=>({children:Array(5).fill({classList:{add:noop}})}),
   quiz:(q,l,f)=>{cb=f;quiz=q},showLoss:()=>lost++}
 const run=vm.runInNewContext(['core/random','core/currency-manager','gameplay/voyage-config','gameplay/direction-engine','gameplay/voyage-clues','gameplay/direction-encounter'].map(read).join('\n')+';directionEncounter',ctx)
 ctx.showCompassGift=fn=>{gifts++;fn()}
 const enter=()=>run(island,1,()=>landed++)
 enter()
 const first=JSON.stringify([quiz.q,quiz.choiceOrder])
 cb(path==='win')
 if(path!=='win'){
   assert.equal(state.life,path==='lost'?1:3)
   assert(quiz.retry)
   island.directionAttempt=JSON.parse(JSON.stringify(island.directionAttempt))
   enter()
   assert.equal(JSON.stringify([quiz.q,quiz.choiceOrder]),first)
   cb(path==='retry')
 }
 cb(true)
 assert.equal(gifts,Number(path==='win'))
 assert.equal(state.compasses,path==='win'?6:5)
 assert.equal(state.life,path==='lost'?0:path==='miss'?2:3)
 assert.equal(lost,Number(path==='lost'))
 assert.equal(landed,Number(path!=='lost'))
}
console.log('12 direction encounters passed')
