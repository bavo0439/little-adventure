const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const read=p=>fs.readFileSync('outputs/paper-craft/'+p+'.js','utf8')
const shop=vm.runInNewContext(read('core/currency-manager')+';'+read('gameplay/direction-engine')+';'+read('gameplay/shop-engine')+';ShopEngine')
const dir=vm.runInNewContext(read('gameplay/direction-engine')+';DirectionEngine')
for(let facing=0;facing<4;facing++)for(let axis=-2;axis<=3;axis++){
 assert.equal(dir.rotate(facing,dir.relative(facing,axis)),(axis+4)%4)
}
const turns=[[0,1,2,3],[3,0,1,2],[2,3,0,1],[1,2,3,0]]
for(let from=0;from<4;from++)for(let to=0;to<4;to++){
 const q=shop.createDirectionQuestion('ตลาด',from,to)
 assert.equal(q.expectedDelta,turns[from][to])
 assert.equal(q.choices.filter(([,d])=>d===q.expectedDelta).length,1)
}
for(const [inputKey,outputKey] of [['fish','coin'],['coin','food']]){
 for(const rate of [2,3,4]){
   const trade=(offered,requested=2,stock=20,realMode=true)=>
     shop.evaluateTrade({offered,requested,rate,stock,realMode,inputKey,outputKey})
   for(const [offset,reward,tilt] of [[0,2,'balanced'],[1,2,inputKey+'-heavy'],[-1,1,outputKey+'-heavy']]){
     const amount=2*rate+offset
     const result=trade(amount)
     assert(result.ok)
     assert.equal(result.debited,amount)
     assert.equal(result.netReward,reward)
     assert.equal(result.tilt,tilt)
     assert.equal(result.adjustedInput,2*rate)
   }
   assert.equal(trade(rate).netReward,1)
   for(const result of [trade(0),trade(1,0),trade(rate-1),trade(4,2,3)]){
     assert(!result.ok)
     assert.equal(result.debited,0)
     assert.equal(result.netReward,0)
   }
   assert(trade(2*rate,2,0,false).ok)
 }
}
console.log('Shop directions and trading rules passed')
