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
for(const rate of [3,4,5]){
 const buy=(offered,requested)=>shop.evaluateTrade({offered,requested,rate,stock:2,realMode:true,inputKey:'coin',outputKey:'food'})
 for(const [offset,penalty,tilt] of [[0,0,'balanced'],[3,1,'food-heavy'],[-1,1,'coin-heavy'],[-2,2,'coin-heavy']]){
   const deal=buy(1,rate+offset)
   assert(deal.ok)
   assert.equal(deal.debited,offset>0?2:1)
   assert.equal(deal.netReward,Math.min(rate,rate+offset))
   if(offset)assert.equal(deal.penaltyKey,offset>0?'coin':'food')
   assert.equal(deal.penalty,penalty)
   assert.equal(deal.tilt,tilt)
 }
 for(const result of [buy(0,1),buy(1,0),buy(3,3*rate),buy(2,2*rate+1)])assert(!result.ok)
}
{
 const inputKey='fish',outputKey='coin'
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
