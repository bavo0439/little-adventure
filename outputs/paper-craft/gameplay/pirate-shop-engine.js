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

 const bySlot=fn=>Object.fromEntries(slots.map(slot=>[slot,fn(slot)]));
 function cloneWardrobe(w){
   return {
     owned:bySlot(slot=>[...w.owned[slot]]),
     equipped:{...w.equipped}
   };
 }

 // Always returns a normalized copy without mutating old saves or coins.
 function getWardrobe(data=state){
   const raw=data&&typeof data==='object'&&data.wardrobe&&typeof data.wardrobe==='object'?data.wardrobe:{};
   const rawOwned=raw.owned&&typeof raw.owned==='object'?raw.owned:{};
   const rawEquipped=raw.equipped&&typeof raw.equipped==='object'?raw.equipped:{};
   const owned=bySlot(slot=>uniqueValidIds(slot,rawOwned[slot]));
   const equipped=bySlot(slot=>owned[slot].includes(rawEquipped[slot])?rawEquipped[slot]:defaultLook[slot]);
   return {owned,equipped};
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

 // Read only committed items, including the isolated Advanced wallet.
 function sceneLook(data=state){
   if(isDetached()&&typeof Advanced!=='undefined'&&Advanced.pirateStore){
     const saved=Advanced.pirateStore().read();
     return getEquipped(saved?.ok?saved.data:{});
   }
   return getEquipped(data);
 }

 function sceneUrl(url){
   const {outfit,hat}=sceneLook();
   return url+(url.includes('?')?'&':'?')+'outfit='+outfit+'&hat='+hat;
 }

 function refreshHero(data=state){
   if(typeof document==='undefined'||typeof LittleHero==='undefined') return false;
   // The map keeps the same SVG node detached while sailing and during init.
   const figure=typeof kid!=='undefined'?kid:document.getElementById('kid');
   const host=figure?.querySelector('.walkingKid');
   if(!host) return false;
   const look=sceneLook(data);
   const armed=figure.querySelector('.armedKid');
   if(armed) armed.innerHTML=LittleHero.armed('mapCaptain',look);
   host.innerHTML=LittleHero.walking(look,{prefix:'mapWalkLayered_'});
   for(const slot of slots)host.setAttribute('data-'+slot,look[slot]);
   return true;
 }

 // Atomic purchase of a single item (skip-tier allowed).
 // Equips only the confirmed purchased slot immediately; never alters the other slot.
 function purchaseItem(slot,id,data=state,opts={}){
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

   const writer=typeof opts.write==='function'?opts.write:SaveManager.write;
   const syncUI=opts.syncUI!==undefined?opts.syncUI:data===state;
   // Atomic write: if write fails (or detached/blocked), leave data untouched.
   if(!writer(next)){
     return {ok:false,reason:'save-failed',item,coins:currentCoins,wardrobe:currentWardrobe};
   }
   data.coins=nextCoins;
   data.wardrobe=cloneWardrobe(nextWardrobe);
   if(syncUI&&typeof document!=='undefined'){
     CurrencyManager.refreshHUD();
     refreshHero(data);
   }
   return {
     ok:true,reason:'purchased',item,debited:item.price,
     coins:nextCoins,wardrobe:cloneWardrobe(nextWardrobe)
   };
 }

 // Free equip of an already-owned item (including 'deckhand' and 'none').
 function equipItem(slot,id,data=state,opts={}){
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

   const writer=typeof opts.write==='function'?opts.write:SaveManager.write;
   const syncUI=opts.syncUI!==undefined?opts.syncUI:data===state;
   if(!writer(next)){
     return {ok:false,reason:'save-failed',item,wardrobe:currentWardrobe};
   }
   data.wardrobe=cloneWardrobe(nextWardrobe);
   if(syncUI&&typeof document!=='undefined'){
     refreshHero(data);
   }
   return {ok:true,reason:'equipped',item,wardrobe:cloneWardrobe(nextWardrobe)};
 }

 function removeHat(data=state,opts={}){
   return equipItem('hat','none',data,opts);
 }

 // Pure preview helpers: strictly never mutate state, coins, ownership, or saves.
 function createPreview(data=state){
   return getEquipped(data);
 }

 function setPreviewItem(preview,slot,id){
   const base=bySlot(key=>getItem(key,preview?.[key])?preview[key]:defaultLook[key]);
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
     ownedBySlot:bySlot(slot=>wardrobe.owned[slot].includes(look[slot])),
     unowned,
     totalPrice,
     canAffordAll:coins>=totalPrice
   };
 }

 return {
   getItem,listItems,getWardrobe,getEquipped,isOwned,getCoins,isDetached,
   purchaseItem,equipItem,removeHat,
   createPreview,setPreviewItem,previewSummary,
   refreshHero,sceneLook,sceneUrl
 };
})();
