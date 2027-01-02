const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=require('./load-questions.cjs')()+fs.readFileSync('outputs/paper-craft/art/equality-reveal.js','utf8')
const state={crew:{round:1,log:{},history:[]}}
const {plan,generate}=vm.runInNewContext(source+`
GameRandom.reset(422)
QuestionSettings.setNegation(Skill.equivalence,true)
;({plan:EqualityReveal.plan,generate:QuestionEngine.generate})`,{state})
const seen=new Set()
for(const category of ['complexEquivalence','equivalence']){
 for(const difficulty of ['easy','normal','hard']){
   for(let i=0;i<1200;i++){
     const q=generate({category,difficulty})
     const before=JSON.stringify(q)
     const steps=plan(q)
     assert.equal(JSON.stringify(q),before)
     const [a,m,b,n]=q.row||[1,q.first,1,q.second]
     const weights=[m*n,a*n,a*b]
     const value=g=>(g.count-g.cut)*weights[g.id]
     for(const step of steps){
       let balance=0
       for(const {left,right,beside,less,modifier=0,modifyRight} of step.rows){
         const l=value(left)+(modifyRight?0:modifier*weights[1])
         const r=value(right)+(beside?value(beside):0)+(modifyRight?modifier*weights[1]:0)
         if(less)assert(l<r)
         else balance+=l-r
       }
       assert(Math.abs(balance)<1e-8,JSON.stringify({q,step}))
     }
     if(q.complexEquivalence||q.level>1){
       const first=steps[0].rows[0]
       const divisionIndex=steps.findIndex(s=>s.division)
       const dividing=divisionIndex!==-1
       const convertedFirst=divisionIndex>1
       if(dividing){
         const grouped=steps[divisionIndex],crossed=steps[divisionIndex+1]
         assert(crossed.division.cross)
         for(const {left,right,beside} of grouped.rows){
           assert([left,right,beside].filter(Boolean).every(g=>Number.isInteger(g.count)&&!g.cut))
           assert.equal(value(left),value(right)+(beside?value(beside):0))
         }
         for(const {left,right,beside} of crossed.rows){
           assert.equal(!!left.cut,!!right.cut)
           if(beside)assert.equal(!!left.cut,!!beside.cut)
         }
       }
       if(convertedFirst){
         const exchange=steps[divisionIndex-1].rows[0]
         assert.equal((exchange.beside||exchange.right).id,q.reverse?0:2)
         assert.equal(first.left.count,first.left.pan)
       }else{
         const adjustFirst=!q.complexEquivalence&&!!q.delta&&q.level>1
         const second=steps[dividing?3:adjustFirst?2:1].rows[0]
         assert.equal(first.left.id,q.reverse?2:0)
         if(!dividing)assert.deepEqual(first.left,second.left)
         assert.equal(first.right.id,1)
         const destination=second.beside||second.right
         assert.equal(destination.id,q.reverse?0:2)
         assert(Number.isInteger(destination.count),JSON.stringify({q,destination}))
         assert.equal(first.left.pan,q.reverse?n:a)
         assert.equal(first.right.pan,adjustFirst?1:(q.reverse?b:m))
         assert.equal(second.consume,q.reverse?m:b)
         assert.equal(destination.pan,q.reverse?a:n)
         if(!adjustFirst)assert.equal(Math.ceil(first.left.count/first.left.pan),Math.ceil(first.right.count/first.right.pan))
         if(!adjustFirst)assert.equal(Math.ceil((second.beside?second.right.cut:first.right.count*second.left.count/first.left.count)/second.consume),Math.ceil(destination.count/destination.pan))
         const asked=q.complexEquivalence?q.target[first.left.id]:q.reverse?(q.count*m+q.delta)*n:q.count
         assert.equal(dividing,asked<first.left.pan)
         assert.equal(first.left.count,Math.max(asked,first.left.pan))
         assert.equal(second.left.count,asked)
         if(dividing){
           const grouped=steps[1],crossed=steps[2]
           assert(crossed.division.cross)
           assert.equal(grouped.rows.length,grouped.division.parts)
           for(const side of ['left','right']){
             assert.equal(grouped.rows.reduce((s,r)=>s+r[side].count,0),first[side].count)
             for(const r of grouped.rows)assert.equal(r[side].cut,0)
           }
           for(const r of crossed.rows)assert.equal(!!r.left.cut,!!r.right.cut)
           assert.equal(crossed.rows.reduce((s,r)=>s+r.left.count-r.left.cut,0),asked)
         }
         assert.equal(first.left.cut,0)
         assert.equal(destination.cut,0)
         for(const step of steps.slice(dividing?3:0)){
           assert.equal(step.rows.length,1)
           assert.deepEqual(step.rows[0].left,second.left)
         }
         if(q.complexEquivalence){
           const keep=q.options[q.k][1]
           assert.equal(steps.length,dividing?4:2)
           if(keep){
             assert.equal(second.right.id,1)
             assert.equal(second.right.count,first.right.count*asked/first.left.count)
             assert(second.right.cut>0)
             assert.equal(second.right.count-second.right.cut,keep)
             assert.equal(second.beside.count,q.options[q.k][q.reverse?0:2])
           }else assert.equal(second.right.cut,second.right.count)
         }
       }
     }
     const rows=steps.at(-1).rows
     if(q.complexEquivalence){
       const result=[0,0,0]
       for(const {right,beside} of rows){
         result[right.id]+=right.count-right.cut
         if(beside)result[beside.id]+=beside.count-beside.cut
       }
       result.forEach((v,i)=>assert(Math.abs(v-q.options[q.k][i])<1e-8))
       assert.equal(rows.reduce((s,r)=>s+r.left.count-r.left.cut,0),q.target[q.reverse?2:0])
     }else{
       const negativeWeight=q.level>1&&q.negation
       const result=rows.reduce((s,r)=>s+(r.less?r.left.count:r.right.count-r.right.cut+(r.beside?.count||0)),0)-Number(negativeWeight)
       assert(Math.abs(result-Number(q.a[q.k]))<1e-8)
       seen.add([q.type,difficulty,q.reverse,q.negation].join())
     }
   }
 }
}
assert.equal(seen.size,7*3*2*2)
console.log('7200 procedural equality reveals passed, all 84 regular combinations and both complex directions')
// Exercise larger divisors independently of the current two-item generator limit.
for(const parts of [2,3,4]){
 const steps=plan({complexEquivalence:true,row:[parts,parts*2,1,2],target:[1,0,0],options:[[0,1,2]],k:0,reverse:false})
 assert.equal(steps[0].rows[0].left.count,parts)
 assert.equal(steps[1].rows.length,parts)
 const kept=steps[2].rows.filter(r=>!r.left.cut)
 assert.equal(kept.length,1)
 for(const r of steps[2].rows)assert.equal(r.left.cut*2,r.right.cut)
}
// Two shells = three oranges. Exchange one orange before dividing the two sides.
{
 const steps=plan({complexEquivalence:true,row:[2,3,2,4],target:[1,0,0],options:[[0,1,1]],k:0,reverse:false})
 const exchange=steps[1].rows[0]
 assert.equal(exchange.right.cut,1)
 assert.equal(exchange.beside.count,2)
 for(const r of steps[2].rows)assert.deepEqual([r.left.count,r.right.count,r.beside.count],[1,1,1])
 assert.equal(steps[3].rows[1].beside.cut,1)
}
// Regular 2-step reverse questions (volume & packing) use the shared scaleSteps plan.
for(const type of ['volume','packing','weight']){
 const steps=plan({equivalence:true,type,level:2,first:2,second:3,count:2,delta:0,reverse:true,negation:false})
 assert.equal(steps.length,2)
 assert.deepEqual([steps[0].rows[0].left.count,steps[0].rows[0].left.pan,steps[0].rows[0].right.count],[12,3,4])
 assert.deepEqual([steps[1].rows[0].left.count,steps[1].rows[0].right.cut,steps[1].rows[0].beside.count,steps[1].rows[0].consume],[12,4,2,2])
 // Reverse with delta +/-1 adjusts B before exchanging so crates stay whole integers.
 for(const delta of [-1,1]){
   const ds=plan({equivalence:true,type,level:3,first:2,second:3,count:2,delta,reverse:true,negation:false})
   assert.equal(ds.length,3)
   assert.equal(ds[0].rows[0].left.count,(4+delta)*3)
   assert.equal(ds[2].rows[0].beside.count,2)
   assert.equal(ds[2].rows[0].consume,2)
 }
}
// All 7 regular types x 2 directions x 2 deltas x 2 negations share the unified regularDelta plan.
for(const type of ['weight','volume','trade','money','area','packing','time']){
 for(const reverse of [false,true]){
   for(const delta of [-1,1]){
     for(const negation of [false,true]){
       const first=delta>0?3:2,second=delta>0?2:3,count=reverse?2:1
       const steps=plan({equivalence:true,type,level:3,first,second,count,delta,reverse,negation})
       assert.equal(steps.length,3)
       const s0=steps[0].rows[0],s1=steps[1].rows[0],s2=steps[2].rows[0]
       const expectedMid=reverse?count*first+delta:count*first
       const expectedAdj=reverse?count*first:expectedMid+delta
       const expectedMax=Math.max(expectedMid,expectedAdj)
       assert.equal(s0.right.pan,1)
       assert.equal(s1.right.pan,1)
       assert.equal(s2.right.pan,1)
       assert.equal(s0.right.count,expectedMid)
       assert.equal(s0.right.slotLines,expectedMax)
       assert.equal(s0.right.slotTotal,expectedAdj)
       assert.equal(s1.right.slotLines,expectedMax)
       assert.equal(s2.right.slotLines,expectedMax)
       assert.equal(s2.right.exchangeCount,expectedAdj)
       assert.equal(s2.beside.count,reverse?count:expectedAdj*second)
       assert.equal(s2.consume,reverse?first:1)
       assert.equal(s1.right.deltaSign,reverse?(delta>0?-1:1):(delta>0?1:-1))
     }
   }
 }
}
