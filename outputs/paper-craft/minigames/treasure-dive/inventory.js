const DiveInventory=(()=>{
 const params=new URLSearchParams(location.search);
 const testing=params.get('advanced')==='1'||params.get('demo')==='1'||(typeof FreeSail!=='undefined'&&FreeSail.active);
 const storageKey=TreasureDiveConfig.inventoryKey+(testing?':advanced':'');
 const labels={silver:'เหรียญเงิน',gem:'อัญมณี',ring:'แหวน',coins:'Coin'};
 const shapes={
  chest:'<path fill="#f7b045" d="M4 20V15Q4 6 13 6H35Q44 6 44 15V20Z"/><path fill="#ba6128" d="M5 20H43V35H5Z"/><path stroke="#ffda63" stroke-width="4" d="M13 8V34M35 8V34"/><path d="M4 20H44"/><rect x="19" y="16" width="10" height="11" rx="2" fill="#ffdf64"/><path d="M24 20V23"/>',
  gem:'<g stroke="#342464" fill="#9760ff"><path d="M3 15L13 4H35L45 15L24 38Z"/><path fill="#f7baff" d="M3 15L13 4H35L45 15Z"/><path fill="#c08aff" d="M14 15L24 4L34 15L24 38Z"/></g>',
  ring:'<circle cx="24" cy="24" r="12" fill="none" stroke-width="10"/><circle cx="24" cy="24" r="12" stroke="#ffce39" stroke-width="5" fill="none"/><path fill="#ff5374" d="M12 8L18 2H30L36 8L24 19Z"/><path stroke="#fff" d="M18 8L21 5"/>',
 };
 let serial=0;
 function icon(id){
  if(id==='coins'||id==='silver'){
   const art=GoldCoinArt.replaceAll('coinRim','diveRim'+(++serial));
   return id==='silver'?art.replace('เหรียญทอง','เหรียญเงิน').replace('<svg ','<svg style="filter:grayscale(1) brightness(1.12) contrast(1.1)" '):art;
  }
  return `<svg viewBox="0 0 48 40" aria-hidden="true" stroke="#673516" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${shapes[id]}</svg>`;
 }
 function empty(){return {silver:0,gem:0,ring:0,coins:0}}
 function read(){
  const raw=localStorage.getItem(storageKey);
  if(raw===null)return empty();
  const data=JSON.parse(raw);
  const valid=n=>Number.isSafeInteger(n)&&n>=0;
  if(!data||![data.silver,data.gem,data.ring].every(valid)||
     (testing&&!valid(data.testCoins??0)))throw Error('Invalid dive inventory');
  const {silver,gem,ring}=data;
  return {silver,gem,ring,coins:testing?(data.testCoins??0):0};
 }
 function deposit(cargo){
  const saved=read();
  for(const id of Object.keys(labels)){
   const sum=saved[id]+cargo[id];
   if(!Number.isSafeInteger(sum)||sum<0)throw Error('Invalid dive quantity');
   saved[id]=sum;
  }
  const {silver,gem,ring,coins}=saved;
  localStorage.setItem(storageKey,JSON.stringify({silver,gem,ring,testCoins:testing?coins:undefined}));
  return saved;
 }
 function summary(cargo){
  return Object.keys(labels).filter(id=>cargo[id]).map(id=>labels[id]+' ×'+cargo[id]).join(' · ');
 }
 function open(snapshot){
  const list=document.createElement('div');
  list.className='diveStock';
  try{
   const saved=snapshot===undefined?read():snapshot;
   for(const id of Object.keys(labels)){
    if(id==='coins')continue;
    list.insertAdjacentHTML('beforeend',`<div>${icon(id)}<span>${labels[id]}</span><strong>${saved[id]}</strong></div>`);
   }
  }catch{list.textContent='อ่านคลังสมบัติไม่ได้'}
  if(document.getElementById('gate')){
   box('คลังสมบัติจากการดำน้ำ',[['ปิด']]);
   gate.querySelector('p').after(list);
  }else{
   const panel=document.createElement('dialog');
   panel.id='diveStockDialog';
   panel.innerHTML='<strong>คลังสมบัติจากการดำน้ำ</strong><form method="dialog"><button>ปิด</button></form>';
   panel.querySelector('form').before(list);
   panel.onclose=()=>panel.remove();
   document.body.append(panel);
   panel.showModal();
  }
 }
 const lives=document.getElementById('lives');
 if(lives){
  lives.insertAdjacentHTML('afterend','<button type="button" class="walletIconBtn" id="diveChest" aria-label="คลังสมบัติ" title="คลังสมบัติ"></button>');
 }
 const trigger=document.getElementById('diveChest');
 if(trigger){
  trigger.innerHTML=icon('chest');
  trigger.onclick=()=>open();
 }
 return {labels,icon,empty,read,deposit,summary,open};
})();
