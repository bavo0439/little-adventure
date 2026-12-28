const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx=vm.createContext({})
for(const file of ['core/random','questions/math/config','questions/math/math-choices','questions/math/math-generator','questions/math/math-engine']){
 vm.runInContext(fs.readFileSync('outputs/paper-craft/'+file+'.js','utf8'),ctx)
}
const engine=vm.runInContext('GameRandom.reset(501); MathEngine',ctx)
for(const level of [1,2,3]){
 for(let i=0;i<500;i++){
  const {start,bought,subtotal,used,extra,total}=engine.inventory(level)
  assert.equal(subtotal,start+bought)
  assert.equal(total,subtotal-used+extra)
  assert(total>=0&&total<=[0,6,10,15][level])
  const r=engine.removal(level)
  assert(r.left>0&&r.left===r.first-r.take)
  assert.equal(r.sum,r.left+r.second)
  assert.equal(r.difference,Math.abs(r.left-r.second))
  const sizes=engine.sizes(level)
  assert.equal(new Set(sizes).size,4)
  for(const most of [true,false])for(const rank of [0,1]){
   const {index}=engine.compare(sizes,most,rank)
   assert.equal(sizes.filter(n=>most?n>sizes[index]:n<sizes[index]).length,rank)
  }
 }
}
for(const [mode,min,max] of [['groups',0,10],['count',1,10],['story',0,15],['position',1,6]]){
 for(let n=min;n<=max;n++){
  const {a,k}=engine.quiz(n,mode)
  assert.equal(a.length,4)
  assert.equal(new Set(a).size,4)
  assert.equal(a[k],String(n))
 }
}
// Supply the digits directly to exercise swaps without relying on a lucky seed.
function subtraction(digits,operands){
 const isolated=vm.createContext({digits:[...digits],operands})
 for(const file of ['core/random','questions/math/config','questions/math/math-choices','questions/math/math-generator']){
   vm.runInContext(fs.readFileSync('outputs/paper-craft/'+file+'.js','utf8'),isolated)
 }
 return vm.runInContext(`
   GameRandom.next=()=>0;
   GameRandom.integer=limit=>digits.shift()-1;
   const q=MathGenerator.expression({operands,maxResult:20});
   q.numbers.join('-')+'='+q.answer
 `,isolated)
}
assert.equal(subtraction([2,8],2),'8-2=6')
assert.equal(subtraction([6,6],2),'6-6=0')
assert.equal(subtraction([4,2,9],3),'9-2-4=3')
assert.equal(subtraction([5,3,4,8,2,1],3),'8-2-1=5')
vm.runInContext('GameRandom.reset(501)',ctx)
for(const profile of Object.values(engine.levels)){
 let zero=0
 for(let i=0;i<10000;i++)if(engine.generate(profile).answer===0)zero++
 assert(zero>0&&zero<900,'zero frequency regression')
}
for(const cap of [6,9,12]){
 for(let i=0;i<500;i++){
   const q=engine.generate({operands:3,max_add_result:cap})
   assert(q.numbers.reduce((a,b)=>a+b)<=cap)
   assert(q.choices.every(n=>n>=0&&n<=cap))
 }
}
assert.throws(()=>engine.generate({operands:3,max_add_result:2}),/Invalid/)
assert.throws(()=>engine.choices(0,{max:1,count:4}),/Too few/)
assert.throws(()=>engine.generate({operands:4}),/Invalid/)
console.log('Standalone math generation and numeric choices OK')
