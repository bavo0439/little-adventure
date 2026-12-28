// One mapping between shop IDs, the existing save format, and the map wallet.
const CurrencyManager=(()=>{
 const fields={
   coin:{name:'coins'},compass:{name:'compasses'},
   fish:{name:'fish',crew:true},food:{name:'food',crew:true}
 }
 const ids=Object.keys(fields)
 function amount(value){
   return Number.isFinite(value)?Math.max(0,Math.floor(value)):0
 }
 function valid(id,value){
   return Number.isFinite(value)&&value>=0&&Number.isSafeInteger(id==='food'?value*10:value)
 }
 function adjust(id,value,delta){
   return id==='food'?(Math.round(value*10)+Math.round(delta*10))/10:value+delta
 }
 function get(id,data=state){
   const {name,crew}=fields[id]
   const value=(crew?data.crew:data)?.[name]
   return id==='food'&&valid(id,value)?value:amount(value)
 }
 function snapshot(data){
   return Object.fromEntries(ids.map(id=>[fields[id].name,get(id,data)]))
 }
 // Rewards are part of the caller's gameplay checkpoint, not separate saves.
 function add(id,count,data=state){
   const total=adjust(id,get(id,data),count)
   if(!Number.isSafeInteger(count)||count<0||!valid(id,total))throw Error('Invalid reward')
   const {name,crew}=fields[id]
   const target=crew?(data.crew??={}):data
   target[name]=total
   return total
 }
 function refreshHUD(){
   for(const id of ids){
     const el=document.getElementById(id+'Count')
     const text=id==='food'?get(id).toFixed(1):String(get(id))
     if(el&&el.textContent!==text)el.textContent=text
   }
 }
 // Stage writes on a copy. Existing gameplay callbacks may retain state or crew references.
 function withBalances(data,values){
   const next={...data}
   for(const id of ids){
     const {name,crew}=fields[id]
     if(!Object.hasOwn(values,name))continue
     if(!valid(id,values[name]))throw Error('Invalid '+name)
     if(crew&&next.crew===data.crew)next.crew={...data.crew}
     const target=crew?next.crew:next
     target[name]=values[name]
   }
   return next
 }
 function commit(values){
   const next=withBalances(state,values)
   if(!SaveManager.write(next))return false
   for(const id of ids){
     const {name,crew}=fields[id]
     if(!Object.hasOwn(values,name))continue
     const target=crew?(state.crew??={}):state
     target[name]=values[name]
   }
   refreshHUD()
   return true
 }
 function trade(input,output,deal){
   const {ok,debited,netReward}=deal
   if(!ok||input===output||!Number.isSafeInteger(debited)||debited<=0||
      !Number.isSafeInteger(netReward)||netReward<0)return false
   const left=adjust(input,get(input),-debited),earned=adjust(output,get(output),netReward)
   return left>=0&&valid(output,earned)&&commit({
     [fields[input].name]:left,[fields[output].name]:earned
   })
 }
 function spend(id,count){
   const left=adjust(id,get(id),-count)
   return valid(id,count)&&left>=0&&commit({[fields[id].name]:left})
 }
 // The movement loop already measured the actual step, including partial legs.
 // Keep unfinished distance with the crew through reroutes and save checkpoints.
 function travel(distance){
   const crew=state.crew
   const total=(crew.travelRemainder??0)+distance
   const {distancePerTick:step,tenthsPerTick}=TravelFoodConfig
   if(total<step-1e-8){crew.travelRemainder=total;return}
   const ticks=Math.floor((total+1e-8)/step)
   crew.travelRemainder=Math.max(0,total-ticks*step)
   const food=get('food')
   if(!food)return
   crew.food=Math.max(0,adjust('food',food,-ticks*tenthsPerTick/10))
   refreshHUD()
 }
 return {travel,adjust,amount,get,add,snapshot,withBalances,trade,spend,refreshHUD}
})()
