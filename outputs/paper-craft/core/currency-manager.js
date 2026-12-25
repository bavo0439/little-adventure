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
 function get(id,data=state){
   const {name,crew}=fields[id]
   return amount((crew?data.crew:data)?.[name])
 }
 function snapshot(data){
   return Object.fromEntries(ids.map(id=>[fields[id].name,get(id,data)]))
 }
 // Rewards are part of the caller's gameplay checkpoint, not separate saves.
 function add(id,count,data=state){
   const total=get(id,data)+count
   if(!Number.isSafeInteger(count)||count<0||!Number.isSafeInteger(total))throw Error('Invalid reward')
   const {name,crew}=fields[id]
   const target=crew?(data.crew??={}):data
   target[name]=total
   return total
 }
 function refreshHUD(){
   for(const id of ids){
     const el=document.getElementById(id+'Count')
     const text=String(get(id))
     if(el&&el.textContent!==text)el.textContent=text
   }
 }
 // Stage writes on a copy. Existing gameplay callbacks may retain state or crew references.
 function withBalances(data,values){
   const next={...data}
   for(const id of ids){
     const {name,crew}=fields[id]
     if(!Object.hasOwn(values,name))continue
     if(!Number.isSafeInteger(values[name])||values[name]<0)throw Error('Invalid '+name)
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
   const left=get(input)-debited,earned=get(output)+netReward
   return left>=0&&Number.isSafeInteger(earned)&&commit({
     [fields[input].name]:left,[fields[output].name]:earned
   })
 }
 function spend(id,count){
   const left=get(id)-count
   return Number.isSafeInteger(count)&&count>=0&&left>=0&&commit({[fields[id].name]:left})
 }
 return {amount,get,add,snapshot,withBalances,trade,spend,refreshHUD}
})()
