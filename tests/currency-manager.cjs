const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const read=file=>fs.readFileSync('outputs/paper-craft/core/'+file+'.js','utf8')
const state={life:3,mapVersion:4,islands:[{},{},{},{}],order:[1,2,0],coins:7,crew:{fish:10,food:3,tag:42}}
const crew=state.crew, hud={}
const ctx={state,Advanced:{active:false},BossScene:{preview:false},FreeSail:{active:false},
 document:{getElementById:id=>hud[id]??={remove(){}}},console:{error(){}},
 localStorage:{getItem:()=>raw,setItem:(key,value)=>{
   assert.equal(key,'pirate-paper-v3')
   if(full)throw Error('quota')
   raw=value
 }}}
let raw=JSON.stringify(state),full=true
const {wallet,save}=vm.runInNewContext(read('config')+';'+read('currency-manager')+';'+read('save-manager')+';({wallet:CurrencyManager,save:SaveManager})',ctx)
const deal={ok:true,debited:6,netReward:2}
assert(!wallet.trade('fish','coin',deal))
assert(!wallet.spend('food',1))
assert.equal(JSON.stringify(state),raw)
full=false
assert(wallet.trade('fish','coin',deal))
assert.equal(state.crew,crew)
assert.equal(crew.fish,4)
assert.equal(state.coins,9)
assert.equal(hud.coinCount.textContent,'9')
assert(!wallet.trade('fish','coin',deal))
assert(!wallet.spend('food',4))
assert(wallet.spend('food',1))
assert.equal(JSON.parse(raw).crew.food,2)
wallet.travel(300)
assert.equal(hud.foodCount.textContent,'1.9')
assert(wallet.trade('coin','food',deal))
assert.equal(JSON.parse(raw).crew.food,3.9)
assert(wallet.spend('food',1))
assert.equal(crew.food,2.9)
assert(!wallet.spend('food',0.01))
assert(!wallet.spend('coin',0.1))
assert.equal(wallet.add('compass',1),1)
assert(!save.patchMainBalances({coins:200}).ok)
ctx.Advanced.active=true
assert(!wallet.spend('food',1))
assert(save.patchMainBalances({coins:12,compasses:3,food:5,fish:15}).ok)
assert.equal(JSON.parse(raw).crew.tag,42)
for(const invalid of [{saveVersion:99},{mapVersion:100},{crew:[]},{order:[]}]){
 raw=JSON.stringify({...state,...invalid})
 const before=raw
 assert(!save.patchMainBalances({coins:100}).ok)
 assert.equal(raw,before)
}
console.log('Wallet rewards, failed writes, stock checks and God Mode validation passed')
