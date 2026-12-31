const mainSaveKey='pirate-paper-v3';
const key=typeof fishingDemo!=='undefined'&&fishingDemo?'pirate-fishing-demo-v1':FreeSail.active?'pirate-paper-demo-v1':mainSaveKey;
// Keep the existing storage keys, skill slots and queued questions from v0.4.
const SaveManager=(()=>{
 const version=5;
 function detached(){return BossScene.preview||(typeof Advanced!=='undefined'&&Advanced.active)}
 let blocked=false;
 function warn(message,error){
   console.error(message,error);
   let status=document.getElementById('saveWarning');
   if(!status){
     status=document.createElement('div');
     status.id='saveWarning';
     status.setAttribute('role','alert');
     document.body.append(status)
   }
   status.textContent=message
 }
 function validate(data){
   if(!data||!Array.isArray(data.islands)||![4,5].includes(data.islands.length)||
      !data.islands.every(o=>o&&typeof o==='object')||!Array.isArray(data.order)||data.order.length!==data.islands.length-1||
      !Number.isFinite(data.life)||data.saveVersion>version||data.mapVersion>4)throw Error('Unsupported save');
 }
 // God Mode is the only Advanced action allowed to edit the main save.
 // Validate without running migration or replacing unrelated voyage fields.
 function readMainBalances(){
   if(!Advanced.active)return {ok:false,reason:'inactive'}
   try{
     const raw=localStorage.getItem(mainSaveKey)
     if(raw===null)return {ok:false,reason:'missing',message:'ไม่พบเซฟเกมหลัก โปรดเริ่มการเดินทางในเกมหลักก่อนใช้ God Mode'}
     const data=JSON.parse(raw)
     validate(data)
     if(data.crew!=null&&(typeof data.crew!=='object'||Array.isArray(data.crew)))throw Error('Invalid crew')
     return {ok:true,data,balances:CurrencyManager.snapshot(data)}
   }catch(error){
     return {ok:false,reason:'corrupt',message:'อ่านเซฟเกมหลักไม่ได้ จึงไม่แก้ไขเพื่อป้องกันข้อมูลเสียหาย',error}
   }
 }
 function patchMainBalances(values,gear={}){
   const current=readMainBalances()
   if(!current.ok)return current
   try{
     const next=CurrencyManager.withBalances(current.data,values)
     if(Object.keys(gear).length){
       const wardrobe=PirateShopEngine.getWardrobe(current.data)
       for(const [slot,id] of Object.entries(gear)){
         if(!PirateShopEngine.getItem(slot,id))return {ok:false,reason:'gear',message:'ไม่พบของที่เลือก กรุณาเลือกใหม่'}
         if(!wardrobe.owned[slot].includes(id))wardrobe.owned[slot].push(id)
         wardrobe.equipped[slot]=id
       }
       next.wardrobe=wardrobe
     }
     localStorage.setItem(mainSaveKey,JSON.stringify(next))
     return {ok:true,message:'บันทึกยอดลงเซฟเกมหลักแล้ว',balances:CurrencyManager.snapshot(next)}
   }catch(error){
     return {ok:false,reason:'storage',message:'บันทึกเซฟเกมหลักไม่ได้ โปรดตรวจสอบพื้นที่จัดเก็บและสิทธิ์ของเบราว์เซอร์',error}
   }
 }
 function migrate(data){
   validate(data)
   if(data.mapVersion!==4){
     const map=fresh(data.order.length===3?'easy':'normal');
     Object.assign(data,{mapVersion:4,x:null,y:null,navigation:null,seen:[]});
     data.islands.forEach((o,i)=>Object.assign(o,map.islands[i]))
   }
   // Preserve damage from saves made when all voyages started with three hearts.
   if(!levels[data.difficulty]){
     data.difficulty='normal';
     if(data.life>0)data.life=Math.min(5,data.life+2)
   }
   // Older saves retain their positions and the original random animal order.
   const last=data.order.length;
   if(!data.islands[last].unit){
     const unit=Math.sqrt(data.islands.slice(0,last).reduce((sum,o)=>sum+o.s*o.s,0)/last);
     data.islands.forEach((o,i)=>{o.unit=i===last?unit:o.s});
     data.islands[last].s=unit*Math.sqrt(5)
   }

   data.saveVersion=version;
   return data
 }
 function load(){
   if(detached())return;
   try{
     const raw=localStorage.getItem(key);
     if(raw!==null)return migrate(JSON.parse(raw))
   }catch(error){
     blocked=true;
     warn('อ่านเซฟไม่ได้ เกมจะไม่เขียนทับเซฟเดิม',error)
   }
 }
 function write(data){
   if(detached()||blocked||!data)return false;
   try{
     localStorage.setItem(key,JSON.stringify({...data,saveVersion:version}));
     document.getElementById('saveWarning')?.remove();
     return true
   }catch(error){
     warn('บันทึกเกมไม่ได้ โปรดตรวจสอบพื้นที่จัดเก็บและสิทธิ์ของเบราว์เซอร์',error);
     return false
   }
 }
 return {load,write,migrate,readMainBalances,patchMainBalances}
})();
function save(){return SaveManager.write(state)}
