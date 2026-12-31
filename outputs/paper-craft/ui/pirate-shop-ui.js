// Pirate Shop UI: Dressing Mirror dialog with mix-and-match preview, single-item purchase
// confirmation, free equipping of owned items, and direction-gate entry matching other shops.
const PirateShopUI=(()=>{
 const SLOT_LABELS={outfit:'ชุด',hat:'หมวก',weapon:'ดาบ',boots:'รองเท้า'};
 const OUTFIT_VIEWBOX=Object.freeze({
   deckhand:'125 765 770 980',
   mate:'125 765 770 980',
   captain:'125 765 770 980',
   legend:'85 765 830 980'
 });

 function coinSvg(){
   return typeof CurrencyIcons!=='undefined'&&CurrencyIcons.coinIconSvg
     ?CurrencyIcons.coinIconSvg('เหรียญทอง')
     :'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffcf4a" stroke="#7d4a1e" stroke-width="2"/></svg>';
 }

 function walletIconSvg(){
   // Compact pirate hat icon for the #wallet button next to Fish & Food shops.
   return '<svg viewBox="0 0 48 38" width="1.75em" height="1.39em" role="img" aria-label="ร้านเครื่องแต่งกายโจรสลัด">'
     +'<path d="M5 24Q13 10 24 7Q35 10 43 24Q34 31 24 27Q14 31 5 24Z" fill="#21324f" stroke="#162033" stroke-width="2.4" stroke-linejoin="round"/>'
     +'<path d="M6 23Q15 11 24 8Q33 11 42 23" fill="none" stroke="#f0be4a" stroke-width="2.4" stroke-linecap="round"/>'
     +'<circle cx="24" cy="17.5" r="3.6" fill="#fff5dd"/>'
     +'<path d="M19 21.5L29 14.5M19 14.5L29 21.5" stroke="#fff5dd" stroke-width="1.6" stroke-linecap="round"/>'
     +'</svg>';
 }

 function itemThumbSvg(slot,id,basePath){
   if(slot==='weapon'||slot==='boots'){
     if(id==='none')return '<svg viewBox="250 980 245 220" aria-hidden="true"><image href="'+LittleHero.assetUrl('weapons/hand-front.png',basePath)+'" width="1024" height="1746"/></svg>';
     const file=(slot==='weapon'?'weapons':'boots')+'/solo-'+id+'.png';
     return '<svg viewBox="0 0 120 90" aria-hidden="true"><image href="'+LittleHero.assetUrl(file,basePath)+'" width="120" height="90"/></svg>';
   }
   if(slot==='hat'){
     if(id==='none'){
       return '<svg viewBox="230 280 560 520" role="img" aria-label="ไม่สวมหมวก">'
         +'<image href="'+LittleHero.assetUrl('base-bare-head.png',basePath)+'" width="1024" height="1746"/>'
         +'</svg>';
     }
     return LittleHero.hatThumbnailSvg(id,{basePath,ariaLabel:PirateShopEngine.getItem('hat',id)?.label||id});
   }
   const vb=OUTFIT_VIEWBOX[id]||'125 765 770 980';
   const label=PirateShopEngine.getItem('outfit',id)?.label||id;
   return '<svg viewBox="'+vb+'" role="img" aria-label="'+label+'">'
     +'<image href="'+LittleHero.assetUrl('outfit-'+id+'.png',basePath)+'" width="1024" height="1746"/>'
     +'</svg>';
 }

 function gateConfig(){
   return {
     id:'pirate',
     destination:PirateShopConfig.gate.destination,
     gateLabel:'คำถามทิศทางร้านเครื่องแต่งกายโจรสลัด'
   };
 }

 function openFromMap(){
   if(PirateShopEngine.isDetached()) return false;
   if(typeof ShopUI==='undefined'||typeof ShopUI.openDirectionGate!=='function') return false;
   ShopUI.openDirectionGate(gateConfig(),()=>open({mode:'map'}));
   return true;
 }

 function open(opts={}){
   const mode=opts.mode==='advanced'?'advanced':opts.mode==='dummy'?'dummy':'map';
   const isTestWallet=mode==='advanced';
   const basePath=opts.basePath||'art/pirate-shop/';
   const store=isTestWallet?(opts.store||(typeof Advanced!=='undefined'&&Advanced.pirateStore?Advanced.pirateStore():null)):null;
   for(const old of document.querySelectorAll('dialog.pirateShopScreen:not([open])')) old.remove();
   const existing=document.querySelector('dialog.pirateShopScreen[open]');
   if(existing) return existing;

   let storeData=null;
   let readFailed=false;
   if(isTestWallet){
     const loaded=store?.read?.();
     if(loaded&&loaded.ok){
       storeData=loaded.data;
     }else{
       readFailed=true;
       storeData={coins:0,wardrobe:undefined};
     }
   }
   const goldLabel=isTestWallet?(store?.label||'ทองทดสอบ'):'เหรียญทอง';
   const currentData=()=>isTestWallet?storeData:state;
   const engineOpts=()=>isTestWallet?{write:store.write,syncUI:false}:{};
   const getCoins=()=>PirateShopEngine.getCoins(currentData());
   const getWardrobe=()=>PirateShopEngine.getWardrobe(currentData());
   const isOwned=(slot,id)=>PirateShopEngine.isOwned(slot,id,currentData());

   // Keep preview strictly separate from equipped/saved state.
   let preview=PirateShopEngine.createPreview(currentData());
   let activeSlot='hat';
   let purchasing=false;

   const dlg=document.createElement('dialog');
   dlg.className='shopScreen pirateShopScreen';
   dlg.setAttribute('aria-label',isTestWallet?PirateShopConfig.gate.destination+' ('+goldLabel+')':PirateShopConfig.gate.destination);
   dlg.dataset.mode=mode;

   // Header
   const header=document.createElement('div');
   header.className='psHeader';
   const title=document.createElement('h2');
   title.className='psTitle';
   title.textContent=isTestWallet?PirateShopConfig.gate.destination+' · '+goldLabel:PirateShopConfig.gate.destination;
   const headerRight=document.createElement('div');
   headerRight.className='psHeaderRight';
   const coinBadge=document.createElement('div');
   coinBadge.className='psCoinBadge';
   coinBadge.setAttribute('aria-label',goldLabel+'ปัจจุบัน');
   coinBadge.innerHTML=coinSvg()+(isTestWallet?'<span class="psCoinLabel">'+goldLabel+'</span>':'')+'<span class="psCoinValue">0</span>';
   const closeBtn=document.createElement('button');
   closeBtn.type='button';
   closeBtn.className='psCloseBtn';
   closeBtn.setAttribute('aria-label','ปิดร้าน');
   closeBtn.textContent='×';
   closeBtn.onclick=()=>dlg.close();
   headerRight.append(coinBadge,closeBtn);
   header.append(title,headerRight);

   // Body: Mirror pane + Catalog pane
   const body=document.createElement('div');
   body.className='psBody';

   const mirrorPane=document.createElement('div');
   mirrorPane.className='psMirrorPane';
   const mirrorWrap=document.createElement('div');
   mirrorWrap.className='psMirrorWrap';
   mirrorWrap.innerHTML=PirateMirror.svg(preview,{prefix:'psMirror_',basePath,reflection:true});
   const caption=document.createElement('div');
   caption.className='psPreviewCaption';
   const actions=document.createElement('div');
   actions.className='psActions';
   const status=document.createElement('p');
   status.className='psStatus';
   status.setAttribute('role','status');
   mirrorPane.append(mirrorWrap,caption,actions,status);

   const catalogPane=document.createElement('div');
   catalogPane.className='psCatalogPane';
   const cards=Object.fromEntries(PirateShopConfig.slots.map(slot=>[slot,{}]));

   function buildSection(slot,headingText){
     const section=document.createElement('section');
     section.className='psSection';
     section.dataset.slot=slot;
     const h=document.createElement('h3');
     h.className='psSectionTitle';
     h.textContent=headingText;
     const grid=document.createElement('div');
     grid.className='psGrid';
     for(const item of PirateShopEngine.listItems(slot)){
       const card=document.createElement('button');
       card.type='button';
       card.className='psCard';
       card.dataset.slot=slot;
       card.dataset.itemId=item.id;
       card.innerHTML='<span class="psThumb">'+itemThumbSvg(slot,item.id,basePath)+'</span>'
         +'<span class="psCardName">'+item.label+'</span>'
         +'<span class="psBadge"></span>';
       card.onclick=()=>{
         activeSlot=slot;
         preview=PirateShopEngine.setPreviewItem(preview,slot,item.id);
         if(!readFailed)setStatus('');
         render();
       };
       cards[slot][item.id]=card;
       grid.append(card);
     }
     section.append(h,grid);
     return section;
   }

   catalogPane.append(
     buildSection('hat','หมวกโจรสลัด'),
     buildSection('outfit','ชุดโจรสลัด'),
     buildSection('weapon','ดาบโจรสลัด'),
     buildSection('boots','รองเท้าบูต')
   );
   body.append(mirrorPane,catalogPane);
   dlg.append(header,body);

   function setStatus(msg,isError=false){
     status.textContent=msg||'';
     status.className=isError?'psStatus error':'psStatus';
   }

   function openConfirm(item){
     if(readFailed||purchasing||isOwned(item.slot,item.id)) return;
     const coinsNow=getCoins();
     if(coinsNow<item.price){
       setStatus(`${goldLabel}ไม่พอ ขาดอีก ${item.price-coinsNow} เหรียญ`,true);
       return;
     }
     const confirmDlg=document.createElement('dialog');
     confirmDlg.className='paper pirateConfirmDialog';
     confirmDlg.setAttribute('aria-label','ยืนยันการซื้อ');
     const leftAfter=coinsNow-item.price;
     confirmDlg.innerHTML=`<h3 class="psConfirmTitle">ยืนยันการซื้อ${SLOT_LABELS[item.slot]}</h3>`
       +`<p class="psConfirmText">ต้องการซื้อ <strong>${item.label}</strong> ราคา <strong>${item.price} ${goldLabel}</strong> ไหม?</p>`
       +`<p class="psConfirmMeta">${goldLabel}ปัจจุบัน ${coinsNow} → คงเหลือ ${leftAfter} เหรียญ</p>`
       +`<div class="psConfirmActions">`
       +`<button type="button" class="psConfirmNo">ยกเลิก</button>`
       +`<button type="button" class="psConfirmYes">ยืนยันซื้อ</button>`
       +`</div>`;
     const btnNo=confirmDlg.querySelector('.psConfirmNo');
     const btnYes=confirmDlg.querySelector('.psConfirmYes');
     btnNo.onclick=()=>confirmDlg.close();
     btnYes.onclick=()=>{
       if(purchasing) return;
       purchasing=true;
       btnYes.disabled=true;
       btnNo.disabled=true;
       try{
         const res=PirateShopEngine.purchaseItem(item.slot,item.id,currentData(),engineOpts());
         if(res.ok){
           // Only the confirmed slot is equipped; preview of the OTHER slot stays preview-only.
           setStatus(`ซื้อและใช้${item.label}เรียบร้อย!`);
         }else if(res.reason==='insufficient-coins'){
           setStatus(`${goldLabel}ไม่พอ ขาดอีก ${res.required-res.coins} เหรียญ`,true);
         }else if(res.reason==='already-owned'){
           setStatus('มีชิ้นนี้อยู่แล้วครับ');
         }else{
           setStatus('บันทึกการซื้อไม่สำเร็จ ไม่ได้หักทอง',true);
         }
       }finally{
         purchasing=false;
         confirmDlg.close();
         render();
       }
     };
     confirmDlg.onclose=()=>confirmDlg.remove();
     document.body.append(confirmDlg);
     confirmDlg.showModal();
     btnNo.focus();
   }

   function makeActionBtn(slot){
     const id=preview[slot];
     const item=PirateShopEngine.getItem(slot,id);
     const wardrobe=getWardrobe();
     const owned=wardrobe.owned[slot].includes(id);
     const equipped=wardrobe.equipped[slot]===id;
     const coinsNow=getCoins();

     const btn=document.createElement('button');
     btn.type='button';
     btn.dataset.actionSlot=slot;
     btn.dataset.actionItem=id;

     if(equipped){
       btn.className='psActionBtn equipped';
       btn.disabled=true;
       btn.textContent=item.id==='none'?item.label:'ใช้อยู่ · '+item.label;
       return {btn,shortfall:0};
     }
     if(owned){
       btn.className='psActionBtn equip';
       btn.textContent=slot==='weapon'&&id==='none'?'เก็บดาบ':slot==='hat'&&id==='none'?'ถอดหมวก (ฟรี)':`ใช้${item.label} (ฟรี)`;
       btn.disabled=readFailed;
       btn.onclick=()=>{
         if(readFailed) return;
         const res=PirateShopEngine.equipItem(slot,id,currentData(),engineOpts());
         if(res.ok){
           setStatus(slot==='weapon'&&id==='none'?'เก็บดาบ':slot==='hat'&&id==='none'?'ถอดหมวกแล้ว':'ใช้'+item.label+'แล้ว');
         }else{
           setStatus('บันทึกการเปลี่ยนชุดไม่สำเร็จ',true);
         }
         render();
       };
       return {btn,shortfall:0};
     }
     const shortfall=Math.max(0,item.price-coinsNow);
     btn.className='psActionBtn buy';
     btn.textContent=`ซื้อ${item.label} · ${item.price} เหรียญ`;
     btn.disabled=readFailed||shortfall>0||purchasing;
     btn.onclick=()=>openConfirm(item);
     return {btn,shortfall};
   }

   function render(){
     const coinsNow=getCoins();
     const wardrobe=getWardrobe();
     coinBadge.querySelector('.psCoinValue').textContent=String(coinsNow);
     PirateMirror.update(mirrorWrap,preview,{basePath,reflection:true});

     caption.textContent='กำลังลอง '+PirateShopEngine.getItem(activeSlot,preview[activeSlot]).label;

     for(const slot of PirateShopConfig.slots){
       for(const item of PirateShopEngine.listItems(slot)){
         const card=cards[slot][item.id];
         const owned=wardrobe.owned[slot].includes(item.id);
         const equipped=wardrobe.equipped[slot]===item.id;
         const isPrev=preview[slot]===item.id;
         card.dataset.preview=isPrev?'true':'false';
         card.dataset.owned=owned?'true':'false';
         card.dataset.equipped=equipped?'true':'false';
         const badge=card.querySelector('.psBadge');
         if(equipped){
           badge.className='psBadge equipped';
           badge.textContent='สวมอยู่';
         }else if(owned){
           badge.className='psBadge owned';
           badge.textContent='มีแล้ว';
         }else{
           badge.className='psBadge price';
           badge.textContent=`${item.price} ทอง`;
         }
       }
     }

     actions.innerHTML='';
     const orderedSlots=[activeSlot,...PirateShopConfig.slots.filter(key=>key!==activeSlot&&preview[key]!==wardrobe.equipped[key])];
     for(const slot of orderedSlots){
       const {btn,shortfall}=makeActionBtn(slot);
       actions.append(btn);
       if(!readFailed&&shortfall>0){
         const sf=document.createElement('p');
         sf.className='psShortfall';
         sf.textContent=`${goldLabel}ขาดอีก ${shortfall} เหรียญ`;
         actions.append(sf);
       }
     }
     const isDirty=PirateShopConfig.slots.some(key=>preview[key]!==wardrobe.equipped[key]);
     if(isDirty){
       const resetBtn=document.createElement('button');
       resetBtn.type='button';
       resetBtn.className='psActionBtn reset';
       resetBtn.textContent='กลับลุคที่สวมอยู่';
       resetBtn.onclick=()=>{
         preview=PirateShopEngine.createPreview(currentData());
         if(!readFailed)setStatus('');
         render();
       };
       actions.append(resetBtn);
     }
   }

   if(readFailed) setStatus(`อ่านข้อมูล${goldLabel}ไม่ได้ กรุณาลองใหม่`,true);
   dlg.onclose=()=>{
     dlg.remove();
   };
   document.body.append(dlg);
   render();
   dlg.showModal();
   return dlg;
 }

 return {slotLabels:SLOT_LABELS,walletIconSvg,itemThumbSvg,gateConfig,openFromMap,open};
})();
