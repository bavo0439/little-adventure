const CurrencyTrading=(()=>{
 function open(back){
   box('Shops',[]);
   gate.classList.add('book');
   const list=block(gate,'levelList','');
   for(const name of [...Object.keys(ShopConfig),'Compass Shop','Pirate Shop']){
     button(list,name,()=>enter(name,{mode:'dummy'}));
   }
   button(list,'God Mode',()=>enter('God Mode',{mode:'dummy'}));
   menuBack(back).focus();
 }
 function openDirectionDialog(shopName='Fish Shop'){
   if(shopName==='Pirate Shop'){
     if(typeof PirateShopUI!=='undefined')PirateShopUI.openFromMap();
     return;
   }
   const cfg=ShopConfig[shopName];
   if(!cfg)return;
   ShopUI.openDirectionGate(cfg,()=>enter(shopName,{mode:'map'}));
 }
 function enter(name,opts={}){
   if(name==='Pirate Shop'){
     if(typeof PirateShopUI!=='undefined')PirateShopUI.open({mode:'advanced'});
     return;
   }
   const mode=opts.mode==='map'?'map':'dummy';
   for(const old of document.querySelectorAll('dialog.shopScreen:not([open])'))old.remove();
   const screen=document.createElement('dialog');
   screen.className='shopScreen';
   screen.setAttribute('aria-label',name);
   document.body.append(screen);
   let shop=null;
   screen.onclose=()=>{
     shop?.cleanup();
     screen.remove();
   };
   if(ShopConfig[name])shop=ShopUI.buildTradeShop(screen,ShopConfig[name],mode);
   else if(name==='God Mode')shop=GodMode.build(screen);
   else menuBack(()=>screen.close(),screen);
   screen.showModal();
   shop?.start();
 }

 const fishShopBtn=typeof document==='undefined'?null:document.getElementById('fishShopBtn');
 if(fishShopBtn){
   fishShopBtn.querySelector('svg').innerHTML=CurrencyIcons.fishMarkup();
   fishShopBtn.onclick=()=>openDirectionDialog('Fish Shop');
 }
 const foodShopBtn=typeof document==='undefined'?null:document.getElementById('foodShopBtn');
 if(foodShopBtn){
   foodShopBtn.querySelector('svg').innerHTML=CurrencyIcons.breadSvgInner();
   foodShopBtn.onclick=()=>openDirectionDialog('Food Shop');
 }
 const pirateShopBtn=typeof document==='undefined'?null:document.getElementById('pirateShopBtn');
 if(pirateShopBtn&&typeof PirateShopUI!=='undefined'){
   const badge=pirateShopBtn.querySelector('svg');
   if(badge)badge.outerHTML=PirateShopUI.walletIconSvg();
   pirateShopBtn.onclick=()=>openDirectionDialog('Pirate Shop');
 }
 return {
   open,
   openFromMap:(shopName='Fish Shop')=>openDirectionDialog(shopName),
   openFoodFromMap:()=>openDirectionDialog('Food Shop'),
   openPirateFromMap:()=>openDirectionDialog('Pirate Shop'),
   configs:ShopConfig
 };
})();
