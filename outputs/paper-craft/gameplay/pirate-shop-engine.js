// Pirate Shop ownership, atomic purchasing, equipping, and isolated preview engine.
// Coordinates with CurrencyManager and SaveManager.write so failed writes never deduct gold or grant items.
const PirateShopEngine=(()=>{
 const {defaultLook,slots,items}=PirateShopConfig;

 function isValidSlot(slot){
   return slots.includes(slot);
 }

 function getItem(slot,id){
   if(!isValidSlot(slot)||typeof id!=='string') return null;
   return Object.hasOwn(items[slot],id)?items[slot][id]:null;
 }

 function listItems(slot){
   if(!isValidSlot(slot)) return [];
   return Object.values(items[slot]);
 }

 function starterIds(slot){
   return listItems(slot).filter(item=>item.starter).map(item=>item.id);
 }

 function uniqueValidIds(slot,rawList){
   const seen=new Set(starterIds(slot));
   if(Array.isArray(rawList)){
     for(const id of rawList){
       if(getItem(slot,id)) seen.add(id);
     }
   }
   // Keep deterministic catalog order.
   return listItems(slot).map(item=>item.id).filter(id=>seen.has(id));
 }

 function cloneWardrobe(w){
   return {
     owned:{outfit:[...w.owned.outfit],hat:[...w.owned.hat]},
     equipped:{outfit:w.equipped.outfit,hat:w.equipped.hat}
   };
 }

 // Always returns a normalized copy without mutating old saves or coins.
 function getWardrobe(data=state){
   const raw=data&&typeof data==='object'&&data.wardrobe&&typeof data.wardrobe==='object'?data.wardrobe:{};
   const rawOwned=raw.owned&&typeof raw.owned==='object'?raw.owned:{};
   const rawEquipped=raw.equipped&&typeof raw.equipped==='object'?raw.equipped:{};
   const owned={
     outfit:uniqueValidIds('outfit',rawOwned.outfit),
     hat:uniqueValidIds('hat',rawOwned.hat)
   };
   const outfit=typeof rawEquipped.outfit==='string'&&owned.outfit.includes(rawEquipped.outfit)
     ?rawEquipped.outfit
     :defaultLook.outfit;
   const hat=typeof rawEquipped.hat==='string'&&owned.hat.includes(rawEquipped.hat)
     ?rawEquipped.hat
     :defaultLook.hat;
   return {owned,equipped:{outfit,hat}};
 }

 function getEquipped(data=state){
   return {...getWardrobe(data).equipped};
 }

 function isOwned(slot,id,data=state){
   const item=getItem(slot,id);
   if(!item) return false;
   return getWardrobe(data).owned[slot].includes(id);
 }

 function getCoins(data=state){
   return CurrencyManager.get('coin',data);
 }

 // Isolated Advanced/preview mode check matching SaveManager.detached().
 function isDetached(){
   return (typeof BossScene!=='undefined'&&!!BossScene.preview)
     ||(typeof Advanced!=='undefined'&&!!Advanced.active);
 }

 // Updates only the in-game walking hero DOM element when present.
 function refreshHero(data=state){
   if(typeof document==='undefined'||typeof LittleHero==='undefined') return false;
   const host=document.querySelector('#kid .walkingKid');
   if(!host) return false;
   const look=getEquipped(data);
   host.innerHTML=LittleHero.walking(look,{prefix:'mapWalkLayered_'});
   host.setAttribute('data-outfit',look.outfit);
   host.setAttribute('data-hat',look.hat);
   return true;
 }

 // Atomic purchase of a single item (skip-tier allowed).
 // Equips only the confirmed purchased slot immediately; never alters the other slot.
 function purchaseItem(slot,id,data=state){
   const item=getItem(slot,id);
   const currentWardrobe=getWardrobe(data);
   const currentCoins=getCoins(data);
   if(!item){
     return {ok:false,reason:'invalid-item',coins:currentCoins,wardrobe:currentWardrobe};
   }
   if(currentWardrobe.owned[slot].includes(id)){
     return {ok:false,reason:'already-owned',item,coins:currentCoins,wardrobe:currentWardrobe};
   }
   if(currentCoins<item.price){
     return {
       ok:false,reason:'insufficient-coins',item,
       required:item.price,coins:currentCoins,wardrobe:currentWardrobe
     };
   }
   const nextCoins=CurrencyManager.adjust('coin',currentCoins,-item.price);
   const nextWardrobe=cloneWardrobe(currentWardrobe);
   nextWardrobe.owned[slot]=uniqueValidIds(slot,[...nextWardrobe.owned[slot],id]);
   nextWardrobe.equipped[slot]=id;

   const next=CurrencyManager.withBalances(data,{coins:nextCoins});
   next.wardrobe=nextWardrobe;

   // Atomic write: if SaveManager.write fails (or detached/blocked), leave data untouched.
   if(!SaveManager.write(next)){
     return {ok:false,reason:'save-failed',item,coins:currentCoins,wardrobe:currentWardrobe};
   }
   data.coins=nextCoins;
   data.wardrobe=cloneWardrobe(nextWardrobe);
   if(typeof document!=='undefined'&&data===state){
     CurrencyManager.refreshHUD();
     refreshHero(data);
   }
   return {
     ok:true,reason:'purchased',item,debited:item.price,
     coins:nextCoins,wardrobe:cloneWardrobe(nextWardrobe)
   };
 }

 // Free equip of an already-owned item (including 'deckhand' and 'none').
 function equipItem(slot,id,data=state){
   const item=getItem(slot,id);
   const currentWardrobe=getWardrobe(data);
   if(!item){
     return {ok:false,reason:'invalid-item',wardrobe:currentWardrobe};
   }
   if(!currentWardrobe.owned[slot].includes(id)){
     return {ok:false,reason:'not-owned',item,wardrobe:currentWardrobe};
   }
   if(currentWardrobe.equipped[slot]===id){
     return {ok:true,reason:'unchanged',item,wardrobe:currentWardrobe};
   }
   const nextWardrobe=cloneWardrobe(currentWardrobe);
   nextWardrobe.equipped[slot]=id;
   const next={...data,wardrobe:nextWardrobe};

   if(!SaveManager.write(next)){
     return {ok:false,reason:'save-failed',item,wardrobe:currentWardrobe};
   }
   data.wardrobe=cloneWardrobe(nextWardrobe);
   if(typeof document!=='undefined'&&data===state){
     refreshHero(data);
   }
   return {ok:true,reason:'equipped',item,wardrobe:cloneWardrobe(nextWardrobe)};
 }

 function removeHat(data=state){
   return equipItem('hat','none',data);
 }

 // Pure preview helpers: strictly never mutate state, coins, ownership, or saves.
 function createPreview(data=state){
   return getEquipped(data);
 }

 function setPreviewItem(preview,slot,id){
   const base=preview&&typeof preview==='object'
     ?{
       outfit:getItem('outfit',preview.outfit)?preview.outfit:defaultLook.outfit,
       hat:getItem('hat',preview.hat)?preview.hat:defaultLook.hat
     }
     :{...defaultLook};
   if(!getItem(slot,id)) return base;
   return {...base,[slot]:id};
 }

 function previewSummary(preview,data=state){
   const look=setPreviewItem(preview,'outfit',preview?.outfit);
   const wardrobe=getWardrobe(data);
   const coins=getCoins(data);
   const unowned=[];
   for(const slot of slots){
     const item=getItem(slot,look[slot]);
     if(item&&!wardrobe.owned[slot].includes(item.id)){
       unowned.push(item);
     }
   }
   const totalPrice=unowned.reduce((sum,item)=>sum+item.price,0);
   return {
     look,
     coins,
     ownedBySlot:{
       outfit:wardrobe.owned.outfit.includes(look.outfit),
       hat:wardrobe.owned.hat.includes(look.hat)
     },
     unowned,
     totalPrice,
     canAffordAll:coins>=totalPrice
   };
 }

 return {
   getItem,listItems,getWardrobe,getEquipped,isOwned,getCoins,isDetached,
   purchaseItem,equipItem,removeHat,
   createPreview,setPreviewItem,previewSummary,
   refreshHero
 };
})();
