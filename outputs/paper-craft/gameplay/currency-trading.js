const CurrencyTrading=(()=>{
 const MAIN_SAVE_KEY='pirate-paper-v3';
 const shops=[
   ['Fish Shop','Fish','Coin'],
   ['Food Shop','Coin','Food'],
   ['Compass Shop','Compass','Cloth']
 ];
 const cardinals=['เหนือ','ออก','ใต้','ตก'];
 const directionChoices=[
   ['ตรงไปข้างหน้า',0],
   ['หันเรือไปด้านหลัง',2],
   ['หันเรือไปด้านซ้าย',3],
   ['หันเรือไปด้านขวา',1]
 ];
 const wrongTurnLine='กัปตันครับ เพราะเราเลี้ยวผิดทาง เราเสียเสบียง 1 ลัง';
 let speechTimer=0;
 let visitToken=0;
 function isAdvancedMode(){
   return typeof Advanced!=='undefined'&&Advanced.active;
 }
 function readFishStock(){
   const val=typeof state==='object'&&state?.crew?state.crew.fish:0;
   return Number.isFinite(val)?Math.max(0,Math.floor(val)):0;
 }
 function syncMapHud(){
   if(typeof state!=='object'||!state)return;
   const coinEl=document.getElementById('coinCount');
   const fishEl=document.getElementById('fishCount');
   const foodEl=document.getElementById('foodCount');
   if(coinEl)coinEl.textContent=String(state.coins??0);
   if(fishEl)fishEl.textContent=String(state.crew?.fish??0);
   if(foodEl)foodEl.textContent=String(state.crew?.food??0);
 }
 function sampleConversionRate(){
   const min=Math.ceil(fish_conversion_min);
   const max=Math.floor(fish_conversion_max);
   return min+GameRandom.integer(max-min+1)
 }
 // Matches #fishBadge geometry and palette, with optional X eye for lying market fish.
 function fishMarkup(xEye=false){
   const eye=xEye
     ?'<path d="M7.2 13.2L10.8 16.8M10.8 13.2L7.2 16.8" fill="none" stroke="#082338" stroke-width="2" stroke-linecap="round"/>'
     :'<circle cx="9" cy="15" r="1.8" fill="#082338" stroke="none"/>';
   return '<g fill="#27baff" stroke="#004572" stroke-width="1.6" stroke-linejoin="round">'
     +'<path d="M11 7Q22 -2 23 4L21 9Z"/>'
     +'<path d="M2 17C6 5 21 1 30 14Q41 3 37 16Q41 29 30 19C22 28 7 26 2 17Z"/>'
     +'<path fill="#fff" stroke="none" d="M4 18Q15 20 29 18Q15 30 4 18"/>'
     +'<path d="M15 20Q17 17 24 24Q26 30 19 27Q15 25 15 20Z"/>'
     +eye+'</g>'
 }
 // Adapted from #fishBadge silhouette in bright white chalk over opaque slate so staggered fish stay countable.
 function chalkFishMarkup(){
   return '<g fill="#2f353b" stroke="#f5f3ea" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'
     +'<path d="M11 7Q22 -2 23 4L21 9Z"/>'
     +'<path d="M2 17C6 5 21 1 30 14Q41 3 37 16Q41 29 30 19C22 28 7 26 2 17Z"/>'
     +'<path d="M6 19Q15 21 27 19" fill="none" stroke="#f5f3ea" stroke-width="1.3" opacity=".7"/>'
     +'<path d="M15 20Q17 17 24 24Q26 30 19 27Q15 25 15 20Z"/>'
     +'<circle cx="9" cy="15" r="1.9" fill="#f5f3ea" stroke="none"/>'
     +'</g>'
 }
 // Wall-mounted enlarged chalkboard showing 1 coin = X fish in chalk artwork, with X fish staggered diagonally.
 function chalkboardSvg(count){
   const layout=count<=2
     ?{scale:1.45,x0:166,y0:40,dx:44,dy:24}
     :count===3
     ?{scale:1.3,x0:148,y0:32,dx:42,dy:21}
     :{scale:1.18,x0:140,y0:25,dx:35,dy:18};
   const fishItems=Array.from({length:count},(_,i)=>{
     const x=layout.x0+i*layout.dx;
     const y=layout.y0+i*layout.dy;
     return `<g class="chalkFish" data-chalk-fish="${i+1}" transform="translate(${x} ${y}) scale(${layout.scale})">${chalkFishMarkup()}</g>`
   }).join('');
   return `<svg viewBox="0 0 340 156" role="img" aria-label="1 เหรียญทอง เท่ากับ ปลา ${count} ตัว">
    <rect x="6" y="6" width="328" height="144" rx="14" fill="#c9894b" stroke="#7d4a1e" stroke-width="3.5"/>
    <rect x="17" y="16" width="306" height="122" rx="8" fill="#2e343a" stroke="#533115" stroke-width="2.5"/>
    <circle cx="24" cy="12" r="3" fill="#6b3d17"/>
    <circle cx="316" cy="12" r="3" fill="#6b3d17"/>
    <path d="M25 25Q90 21 155 26M220 128Q275 131 312 124" stroke="#ffffff" stroke-width="2" opacity=".08" fill="none" stroke-linecap="round"/>
    <g class="chalkCoin" transform="translate(64 78)" stroke="#f6f4eb" stroke-linejoin="round" stroke-linecap="round">
     <circle cy="5" r="30" fill="#f6f4eb" fill-opacity=".08" stroke-width="2.4" opacity=".75"/>
     <path d="M-17 28v4M-9 32v4M0 33.5v4M9 32v4M17 28v4" stroke-width="2" opacity=".75"/>
     <circle r="30" fill="#2e343a" stroke-width="3"/>
     <circle r="24.5" fill="none" stroke-width="1.6" stroke-dasharray="6 4" opacity=".82"/>
     <circle r="19" fill="#f6f4eb" fill-opacity=".1" stroke-width="2.2"/>
     <path d="M-13 9L4-16M-4 14L12-11" stroke-width="2.4" opacity=".78"/>
     <path d="M-17-12Q-12-21-2-23" fill="none" stroke-width="2.6" opacity=".9"/>
    </g>
    <g class="chalkEquals" stroke="#f7f5ed" stroke-width="6.5" stroke-linecap="round">
     <path d="M108 68H132"/>
     <path d="M108 86H132"/>
    </g>
    <g class="chalkFishGroup" data-fish-count="${count}">${fishItems}</g>
    <rect x="256" y="138" width="24" height="6" rx="2.5" fill="#f4f1e6" stroke="#b9b2a1" stroke-width="1.2"/>
   </svg>`
 }
 // Adapted from art/gold-coin.js palette and sheen for upright icon or flat pan coin.
 function coinIconSvg(label='เหรียญทอง'){
   return `<svg viewBox="0 0 180 180" role="img" aria-label="${label}" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="90" cy="96" r="72" fill="#e98210" stroke="#804113" stroke-width="5"/>
    <path d="M48 147v7M62 154v7M76 158v7M90 160v7M104 158v7M118 154v7M132 147v7" stroke="#b35912" stroke-width="4.5"/>
    <circle cx="90" cy="87" r="72" fill="#ffce28" stroke="#8f4815" stroke-width="5"/>
    <circle cx="90" cy="87" r="65" fill="none" stroke="#fff6a0" stroke-width="4"/>
    <circle cx="90" cy="87" r="54" fill="#ffac17" stroke="#dd7610" stroke-width="4"/>
    <path d="M39 112Q90 174 141 112" fill="none" stroke="#ffe671" stroke-width="4"/>
    <path d="M38 97A53 53 0 0 1 95 34L44 113Z M49 121L104 36L116 41L58 130Z" fill="#ffce38"/>
    <path d="M36 60Q46 37 70 30" fill="none" stroke="#fffde0" stroke-width="6"/>
   </svg>`
 }
 // Cute cartoon two-hands-shaking icon for Deal button (icon only, no circular frame or visible text).
 function dealIconSvg(){
   return `<svg viewBox="2 8 60 44" aria-hidden="true" stroke="#4b2811" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M32 10V15M22 13L25 17M42 13L39 17" stroke="#f59e0b" stroke-width="2.6" fill="none"/>
    <path d="M4 24H15L19 39H4Z" fill="#2388a6"/>
    <path d="M60 24H49L45 39H60Z" fill="#d95341"/>
    <path d="M15 26L25 23Q31 21 36 25L45 31Q48 34 45 38L37 46Q33 49 28 46L17 38Z" fill="#ffd2a6"/>
    <path d="M49 26L38 23Q32 22 27 26L23 30Q21 33 25 35L31 32L42 40Q46 42 48 38Z" fill="#f7be8b"/>
    <path d="M23 41L27 37M27 44L32 39M32 46L37 41M37 45L41 41" fill="none" stroke="#7e4520" stroke-width="2.1"/>
    <path d="M28 29Q32 27 36 30" fill="none" stroke="#fff0d8" stroke-width="2"/>
   </svg>`
 }
 function fishIconSvg(label='ปลาสะสม'){
   return `<svg viewBox="0 0 40 30" role="img" aria-label="${label}">${fishMarkup(false)}</svg>`
 }
 function compassIconSvg(label='เข็มทิศ'){
   if(typeof PrizeCompass!=='undefined'&&PrizeCompass.badge){
     return PrizeCompass.badge.replace('<svg ',`<svg role="img" aria-label="${label}" `)
   }
   return `<svg viewBox="-80 -80 160 165" role="img" aria-label="${label}"><circle r="77" fill="#ffcc25" stroke="#924515" stroke-width="4"/></svg>`
 }
 function breadIconSvg(label='อาหาร'){
   return `<svg viewBox="0 0 48 38" role="img" aria-label="${label}" stroke="#682821" stroke-width="1.6" stroke-linejoin="round">`
     +'<path fill="#d58f65" d="M12 22V12Q8 8 15 6L30 2Q40 0 46 8L45 22 27 32Z"/>'
     +'<path fill="#f7be71" d="M12 12Q8 8 15 6L30 2Q40 0 46 8L29 15 27 32 12 27Z"/>'
     +'<path fill="#fff0bf" d="M14 24V12Q10 8 16 8Q24 8 28 14L26 16V29Z"/>'
     +'<path fill="#9e482d" stroke="none" d="M18 5Q25 5 29 11Q23 6 18 5M24 4Q31 3 35 9Q29 5 24 4M31 2Q38 2 41 7Z"/>'
     +'<path fill="#f5b361" d="M8 25 9 19Q21 20 25 29L24 33 14 36 2 31V27Z"/>'
     +'<path fill="#ffedb6" d="M9 19Q18 18 25 29L21 31 8 23ZM2 27 10 24Q17 25 21 32L13 35Q6 33 2 27Z"/>'
     +'<path stroke="#ac5d40" stroke-width="2.5" stroke-linecap="round" d="M34 18h0m6-4h0m-5 10h0"/>'
     +'<path stroke="#e9ae59" stroke-width="2" stroke-linecap="round" d="M18 13h0m5 5h0M11 29h0"/>'
     +'</svg>'
 }
 function toNonNegInt(val){
   return Number.isFinite(val)?Math.max(0,Math.floor(val)):0
 }
 function readMainSave(){
   try{
     const raw=localStorage.getItem(MAIN_SAVE_KEY);
     if(raw===null)return {ok:false,reason:'missing',message:'ไม่พบเซฟเกมหลัก โปรดเริ่มการเดินทางในเกมหลักก่อนใช้ God Mode'};
     const data=JSON.parse(raw);
     if(!data||typeof data!=='object'||Array.isArray(data)||!Array.isArray(data.islands)||!Array.isArray(data.order)){
       return {ok:false,reason:'corrupt',message:'อ่านเซฟเกมหลักไม่ได้ จึงไม่แก้ไขเพื่อป้องกันข้อมูลเสียหาย'};
     }
     return {
       ok:true,
       data,
       balances:{
         coins:toNonNegInt(data.coins),
         compasses:toNonNegInt(data.compasses),
         fish:toNonNegInt(data.crew?.fish),
         food:toNonNegInt(data.crew?.food)
       }
     };
   }catch(error){
     return {ok:false,reason:'corrupt',message:'อ่านเซฟเกมหลักไม่ได้ จึงไม่แก้ไขเพื่อป้องกันข้อมูลเสียหาย',error};
   }
 }
 function patchMainSave(nextBalances){
   const latest=readMainSave();
   if(!latest.ok)return latest;
   const patched={...latest.data};
   patched.coins=toNonNegInt(nextBalances.coins);
   patched.compasses=toNonNegInt(nextBalances.compasses);
   const existingCrew=latest.data.crew&&typeof latest.data.crew==='object'&&!Array.isArray(latest.data.crew)?latest.data.crew:{};
   patched.crew={
     ...existingCrew,
     fish:toNonNegInt(nextBalances.fish),
     food:toNonNegInt(nextBalances.food)
   };
   try{
     localStorage.setItem(MAIN_SAVE_KEY,JSON.stringify(patched));
     return {ok:true,message:'บันทึกยอดลงเซฟเกมหลักแล้ว',balances:{
       coins:patched.coins,
       compasses:patched.compasses,
       fish:patched.crew.fish,
       food:patched.crew.food
     }};
   }catch(error){
     return {ok:false,reason:'storage',message:'บันทึกเซฟเกมหลักไม่ได้ โปรดตรวจสอบพื้นที่จัดเก็บและสิทธิ์ของเบราว์เซอร์',error};
   }
 }
 function buildGodMode(screen){
   screen.classList.add('godMode');
   const topBar=document.createElement('div');
   topBar.className='godModeTop';
   menuBack(()=>screen.close(),topBar);
   const title=document.createElement('h2');
   title.className='godModeTitle';
   title.textContent='God Mode';
   topBar.append(title);

   const panel=document.createElement('div');
   panel.className='godModePanel';
   const note=document.createElement('p');
   note.className='godModeNote';
   note.textContent='แก้ไขยอดจริงในเซฟเกมหลัก (กด Save เพื่อบันทึก)';

   const status=document.createElement('div');
   status.className='godModeStatus';
   status.setAttribute('role','status');
   status.setAttribute('aria-live','polite');

   const list=document.createElement('div');
   list.className='godModeList';

   const saveBtn=document.createElement('button');
   saveBtn.type='button';
   saveBtn.className='godModeSaveBtn';
   saveBtn.textContent='Save';

   const loaded=readMainSave();
   const draft=loaded.ok
     ?{...loaded.balances}
     :{coins:0,compasses:0,fish:0,food:0};
   let editable=loaded.ok;
   const rowDefs=[
     {key:'coins',label:'เหรียญทอง',art:coinIconSvg('เหรียญทอง')},
     {key:'compasses',label:'เข็มทิศ',art:compassIconSvg('เข็มทิศ')},
     {key:'fish',label:'ปลา',art:fishIconSvg('ปลา')},
     {key:'food',label:'อาหาร',art:breadIconSvg('อาหาร')}
   ];
   const valueEls={};
   const stepBtns=[];

   function setStatus(kind,msg){
     status.dataset.kind=kind;
     status.textContent=msg;
   }
   function syncRow(def){
     const val=String(draft[def.key]);
     const el=valueEls[def.key];
     el.textContent=val;
     el.setAttribute('aria-label',`${def.label} ${val}`);
   }
   function setEditable(flag){
     editable=flag;
     for(const b of stepBtns)b.disabled=!flag;
     saveBtn.disabled=!flag;
   }

   for(const def of rowDefs){
     const row=document.createElement('div');
     row.className='godModeRow';
     row.dataset.currency=def.key;

     const minusBtn=stepButton('minus',`ลด ${def.label} 1`,()=>{
       if(!editable)return;
       draft[def.key]=Math.max(0,draft[def.key]-1);
       syncRow(def);
       setStatus('dirty','ยังไม่ได้บันทึก');
     });
     minusBtn.classList.add('godModeStepBtn');

     const icon=document.createElement('div');
     icon.className='godModeIcon';
     icon.innerHTML=def.art;

     const plusBtn=stepButton('plus',`เพิ่ม ${def.label} 1`,()=>{
       if(!editable)return;
       draft[def.key]=Math.max(0,draft[def.key]+1);
       syncRow(def);
       setStatus('dirty','ยังไม่ได้บันทึก');
     });
     plusBtn.classList.add('godModeStepBtn');

     const amount=document.createElement('span');
     amount.className='godModeAmount';
     amount.dataset.amount=def.key;
     valueEls[def.key]=amount;
     syncRow(def);

     stepBtns.push(minusBtn,plusBtn);
     row.append(minusBtn,icon,plusBtn,amount);
     list.append(row);
   }

   saveBtn.onclick=()=>{
     if(!editable)return;
     const result=patchMainSave(draft);
     if(!result.ok){
       setStatus('error',result.message);
       if(result.reason==='missing'||result.reason==='corrupt')setEditable(false);
       return;
     }
     Object.assign(draft,result.balances);
     for(const def of rowDefs)syncRow(def);
     setStatus('ok',result.message);
   };

   if(!loaded.ok){
     setEditable(false);
     setStatus('error',loaded.message);
   }else{
     setStatus('idle','โหลดยอดจากเซฟเกมหลักแล้ว');
   }

   panel.append(note,list,saveBtn,status);
   screen.append(topBar,panel);
   return {start(){},cleanup(){}}
 }
 function lyingFishGroup(count){
   if(count===1){
     return `<svg viewBox="0 0 84 50" role="img" aria-label="1 fish">
      <ellipse cx="42" cy="40" rx="20" ry="3.5" fill="#7a4c20" opacity=".18"/>
      <g transform="translate(22 10)">${fishMarkup(true)}</g>
     </svg>`
   }
   return `<svg viewBox="0 0 132 62" role="img" aria-label="5 fish">
    <ellipse cx="44" cy="27" rx="16" ry="2.6" fill="#7a4c20" opacity=".14"/>
    <ellipse cx="88" cy="27" rx="16" ry="2.6" fill="#7a4c20" opacity=".14"/>
    <ellipse cx="23" cy="56" rx="16" ry="2.8" fill="#7a4c20" opacity=".18"/>
    <ellipse cx="66" cy="56" rx="16" ry="2.8" fill="#7a4c20" opacity=".18"/>
    <ellipse cx="109" cy="56" rx="16" ry="2.8" fill="#7a4c20" opacity=".18"/>
    <g transform="translate(25 2) scale(.92)">${fishMarkup(true)}</g>
    <g transform="translate(69 2) scale(.92)">${fishMarkup(true)}</g>
    <g transform="translate(4 31) scale(.92)">${fishMarkup(true)}</g>
    <g transform="translate(47 31) scale(.92)">${fishMarkup(true)}</g>
    <g transform="translate(90 31) scale(.92)">${fishMarkup(true)}</g>
   </svg>`
 }
 // Minimal cute cartoon two-pan balance viewed at a slight angle:
 // left round dish pan with existing gold coin lying flat, right square tray pan with X-eye fish lying down.
 function balanceSvg(){
   return `<svg viewBox="0 0 380 212" role="img" aria-label="ตราชั่งสองถาด ฝั่งซ้ายเหรียญทอง ฝั่งขวาปลา">
    <ellipse cx="190" cy="197" rx="134" ry="10" fill="#542b0f" opacity=".24"/>
    <g stroke="#364a5b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
     <path d="M98 192L114 146Q118 136 130 136H250Q262 136 266 146L282 192Q284 198 276 198H104Q96 198 98 192Z" fill="#cedbe6"/>
     <path d="M114 146Q118 136 130 136H250Q262 136 266 146L261 153H119Z" fill="#ebf2f8" stroke="none"/>
     <path d="M104 184H276L280 194H100Z" fill="#a8bacb" stroke="none"/>
     <path d="M126 154L117 182" stroke="#ffffff" stroke-width="4.5" opacity=".62"/>
     <ellipse cx="110" cy="143" rx="11" ry="4.5" fill="#4f6578"/>
     <ellipse cx="270" cy="143" rx="11" ry="4.5" fill="#4f6578"/>
     <path d="M137 141V126M243 141V126" stroke="#6d8396" stroke-width="3.2"/>
     <path d="M106 142V114H114V142Z" fill="#aebfcb"/>
     <path d="M266 142V114H274V142Z" fill="#aebfcb"/>
     <path d="M180 140L183 56H197L200 140Z" fill="#b7c8d6"/>
     <circle cx="190" cy="118" r="6.5" fill="#eef4fa"/>
     <path d="M174 34Q190 27 206 34L201 58H179Z" fill="#fffdf6"/>
     <path d="M184 44H187M193 44H196" stroke="#8598a8" stroke-width="2"/>
     <path class="balanceNeedle" d="M190 54V34" stroke="#1e80c9" stroke-width="3.2"/>
     <g class="balanceBeam">
     <path d="M100 107Q146 116 190 113Q234 116 280 107L277 121Q234 127 190 123Q146 127 103 121Z" fill="#dce6ef"/>
     <rect x="93" y="96" width="24" height="19" rx="5" fill="#b8c9d8"/>
     <rect x="263" y="96" width="24" height="19" rx="5" fill="#b8c9d8"/>
     <path d="M22 86Q28 113 100 113Q172 113 178 86Z" fill="#b7c8d8"/>
     <ellipse cx="100" cy="86" rx="78" ry="22" fill="#edf4fa"/>
     <ellipse cx="100" cy="88" rx="66" ry="15" fill="#d5e2ee" stroke="none"/>
     <path d="M40 84Q66 75 110 76" fill="none" stroke="#ffffff" stroke-width="3" opacity=".8"/>
     <g aria-label="coin on left pan">
      <ellipse cx="100" cy="92" rx="34" ry="11.5" fill="#5e4012" opacity=".24" stroke="none"/>
      <path d="M68 85V90A32 13.5 0 0 0 132 90V85Z" fill="#e98210" stroke="#804113" stroke-width="2.4"/>
      <path d="M77 95v4M88 97.5v4M100 98.5v4M112 97.5v4M123 95v4" stroke="#b35912" stroke-width="2.2"/>
      <g transform="translate(100 84) scale(1 .42)">
       <circle r="32" fill="#ffce28" stroke="#8f4815" stroke-width="4.2"/>
       <circle r="27.5" fill="none" stroke="#fff6a0" stroke-width="3.2"/>
       <circle r="22" fill="#ffac17" stroke="#dd7610" stroke-width="3"/>
       <path d="M-21 4A22 22 0 0 1 3-22L-18 11Z M-16 14L7-21L13-18L-12 18Z" fill="#ffce38" stroke="none"/>
       <path d="M-22-11Q-17-22-6-25" fill="none" stroke="#fffde0" stroke-width="4.2"/>
      </g>
     </g>
     <path d="M210 95H364V101Q364 105 358 105H216Q210 105 210 101Z" fill="#9fb3c5"/>
     <path d="M223 68Q226 64 232 64H342Q348 64 351 68L365 94Q367 98 361 98H213Q207 98 209 94Z" fill="#eaf2f9"/>
     <path d="M234 69H274L250 94H218Z" fill="#ffffff" opacity=".55" stroke="none"/>
     <g aria-label="fish on right pan">
      <ellipse cx="288" cy="87" rx="43" ry="7.5" fill="#466075" opacity=".24" stroke="none"/>
      <g transform="translate(244 55) scale(2.15 1.38)">${fishMarkup(true)}</g>
     </g>
     </g>
    </g>
   </svg>`
 }
 function stepButton(kind,label,onClick){
   const b=document.createElement('button');
   b.type='button';
   b.className='shopStepBtn '+kind;
   b.dataset.action=kind;
   b.setAttribute('aria-label',label);
   b.innerHTML=kind==='plus'
     ?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V19M5 12H19"/></svg>'
     :'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12H19"/></svg>';
   b.onclick=onClick;
   return b
 }
 function cancelGreeting(){
   visitToken++;
   clearTimeout(speechTimer);
   speechTimer=0;
   if(typeof hush==='function')hush();
 }
 function buildFishShop(screen,mode='dummy'){
   const realMode=mode==='map'&&!isAdvancedMode()&&typeof state==='object'&&!!state;
   cancelGreeting();
   const token=visitToken;
   const rate=sampleConversionRate();
   const greetingLine=`จะเอาปลามาขายกี่ตัวดีครับ วันนี้ ปลา ${rate} ตัวแลกได้ 1 เหรียญทอง`;
   screen.classList.add('fishShop');
   screen.dataset.shopMode=realMode?'map':'dummy';
   screen.dataset.conversionRate=String(rate);
   if(realMode)screen.dataset.stockLeft=String(readFishStock());
   screen.addEventListener('selectstart',e=>e.preventDefault());
   const totals={fish:0,coin:0};

   const scene=document.createElement('div');
   scene.className='fishShopScene';
   const backdrop=document.createElement('img');
   backdrop.src='art/fish-shop.png';
   backdrop.alt='Cartoon fish market stall with a merchant and fish lying in rows';
   scene.append(backdrop);

   const topBar=document.createElement('div');
   topBar.className='fishShopTop';

   // Single shared top frame ordered left to right: coin total -> fish total -> Deal handshake button.
   const totalsBar=document.createElement('div');
   totalsBar.className='fishShopTotals';
   totalsBar.setAttribute('aria-label','Coin total, fish total, and Deal');
   const coinTotalEl=document.createElement('span');
   coinTotalEl.className='shopTotalValue';
   coinTotalEl.dataset.total='coin';
   coinTotalEl.textContent='0';
   const fishTotalEl=document.createElement('span');
   fishTotalEl.className='shopTotalValue';
   fishTotalEl.dataset.total='fish';
   fishTotalEl.textContent='0';

   const coinWrap=document.createElement('div');
   coinWrap.className='shopTotal';
   coinWrap.dataset.currency='coin';
   coinWrap.innerHTML=coinIconSvg('Coin total');
   coinWrap.append(coinTotalEl);

   const fishWrap=document.createElement('div');
   fishWrap.className='shopTotal';
   fishWrap.dataset.currency='fish';
   fishWrap.innerHTML=fishIconSvg('Fish total');
   fishWrap.append(fishTotalEl);

   const dealBtn=document.createElement('button');
   dealBtn.type='button';
   dealBtn.className='fishShopDeal';
   dealBtn.setAttribute('aria-label','Deal');
   dealBtn.innerHTML=dealIconSvg();
   let dealPulse=0;
   let dealt=false;
   let tradeSettled=false;
   let tradeLocked=false;
   let holdTimer=0;
   const reelTimers=[];
   const REEL_MS=720;
   const HOLD_MS=1000;
   function clearTradeTimers(){
     clearTimeout(holdTimer);
     holdTimer=0;
     while(reelTimers.length)clearTimeout(reelTimers.pop());
   }
   function setReelStatic(el,value){
     const s=String(Math.max(0,Math.floor(value)));
     el.textContent=s;
     el.dataset.reelValue=s;
     el.dataset.reelDir='';
     el.setAttribute('aria-label',s);
   }
   function animateReel(el,fromVal,toVal,dir){
     const from=Math.max(0,Math.floor(fromVal));
     const to=Math.max(0,Math.floor(toVal));
     el.dataset.reelFrom=String(from);
     el.dataset.reelTo=String(to);
     el.dataset.reelDir=dir;
     el.setAttribute('aria-label',String(to));
     if(from===to){
       el.dataset.reelValue=String(to);
       return new Promise(resolve=>{
         const t=setTimeout(resolve,REEL_MS);
         reelTimers.push(t);
       });
     }
     const fStr=String(from);
     const tStr=String(to);
     const width=Math.max(fStr.length,tStr.length);
     const fPad=fStr.padStart(width,'0');
     const tPad=tStr.padStart(width,'0');
     const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
     const dur=reduced?120:REEL_MS;
     el.textContent='';
     const cols=[];
     for(let i=0;i<width;i++){
       const fd=Number(fPad[i]);
       const td=Number(tPad[i]);
       const col=document.createElement('span');
       col.className='reelCol';
       const strip=document.createElement('span');
       strip.className='reelStrip';
       // Build digit sequence from fd to td in the requested direction
       const seq=[fd];
       if(dir==='up'){
         // Coins increase: digits scroll UP (0 -> -end)
         if(fd!==td){
           let cur=fd;
           while(cur!==td){cur=(cur+1)%10;seq.push(cur);}
         }
         if(i===width-1&&seq.length<4){
           for(let k=1;k<=10;k++)seq.push((td+k)%10);
           seq[seq.length-1]=td;
         }
       }else{
         // Fish decrease: digits scroll DOWN (-end -> 0)
         if(fd!==td){
           let cur=fd;
           while(cur!==td){cur=(cur+9)%10;seq.push(cur);}
         }
         if(i===width-1&&seq.length<4){
           for(let k=1;k<=10;k++)seq.push((td+10-k)%10);
           seq[seq.length-1]=td;
         }
       }
       const ordered=dir==='up'?seq:[...seq].reverse();
       for(const d of ordered){
         const s=document.createElement('span');
         s.textContent=String(d);
         strip.append(s);
       }
       const steps=ordered.length-1;
       const startY=dir==='up'?0:-steps*1.15;
       const endY=dir==='up'?-steps*1.15:0;
       strip.style.transform=`translateY(${startY}em)`;
       col.append(strip);
       el.append(col);
       cols.push({strip,endY,delay:(width-1-i)*45});
     }
     void el.offsetWidth;
     let maxTotal=dur;
     for(const c of cols){
       const colDur=Math.max(reduced?100:480,dur-c.delay);
       maxTotal=Math.max(maxTotal,colDur+c.delay);
       c.strip.style.transition=`transform ${colDur}ms cubic-bezier(.16,.88,.32,1) ${c.delay}ms`;
       c.strip.style.transform=`translateY(${c.endY}em)`;
     }
     return new Promise(resolve=>{
       const t=setTimeout(()=>{
         setReelStatic(el,to);
         resolve();
       },maxTotal+30);
       reelTimers.push(t);
     });
   }

   // Real inventory readout shown ONLY in pirate-map mode (kept visually distinct from the offer bar).
   const invBar=realMode?document.createElement('div'):null;
   const invCoinVal=realMode?document.createElement('span'):null;
   const invFishVal=realMode?document.createElement('span'):null;
   if(realMode){
     invBar.className='fishShopInventory';
     invBar.setAttribute('aria-label','คลังเหรียญทองและปลาปัจจุบัน');
     invBar.dataset.animState='idle';
     const invLabel=document.createElement('span');
     invLabel.className='invLabel';
     invLabel.textContent='คลัง';
     const invCoin=document.createElement('div');
     invCoin.className='invItem';
     invCoin.dataset.inv='coin';
     invCoin.innerHTML=coinIconSvg('เหรียญในคลัง');
     invCoinVal.className='reelWindow';
     invCoinVal.dataset.invValue='coin';
     setReelStatic(invCoinVal,Number.isFinite(state.coins)?state.coins:0);
     invCoin.append(invCoinVal);
     const invFish=document.createElement('div');
     invFish.className='invItem';
     invFish.dataset.inv='fish';
     invFish.innerHTML=fishIconSvg('ปลาในคลัง');
     invFishVal.className='reelWindow';
     invFishVal.dataset.invValue='fish';
     setReelStatic(invFishVal,readFishStock());
     invFish.append(invFishVal);
     invBar.append(invLabel,invCoin,invFish);
   }
   function evaluateDeal(){
     const c=totals.coin;
     const f=totals.fish;
     const required=c*rate;
     const tilt=f===required?'balanced':f>required?'fish-heavy':'coin-heavy';
     const netCoins=f<required?Math.max(0,c-1):c;
     return {c,f,required,tilt,netCoins};
   }
   dealBtn.onclick=()=>{
     if(tradeLocked)return;
     clearTimeout(dealPulse);
     dealBtn.classList.remove('dealt');
     void dealBtn.offsetWidth;
     dealBtn.classList.add('dealt');
     dealPulse=setTimeout(()=>dealBtn.classList.remove('dealt'),260);
     if(dealt)return;
     const outcome=evaluateDeal();
     if(realMode){
       const stock=readFishStock();
       if(outcome.c<=0||outcome.f<=0||outcome.f>stock){
         screen.dataset.dealResult=outcome.c===0&&outcome.f>0?'rejected-zero-coin':outcome.f===0?'rejected-zero-fish':'rejected-stock';
         if(outcome.f>0&&outcome.c===0)balance.dataset.tilt='fish-heavy';
         else if(outcome.c>0&&outcome.f===0)balance.dataset.tilt='coin-heavy';
         return;
       }
       // Prevent free coins when fish offered is far below the penalty-adjusted coin value.
       if(outcome.f<(outcome.c-1)*rate){
         balance.dataset.tilt='coin-heavy';
         screen.dataset.dealResult='rejected-insufficient';
         screen.dataset.lastNetCoins='0';
         screen.dataset.lastDebitedFish='0';
         return;
       }
       const beforeCoins=Number.isFinite(state.coins)?Math.max(0,Math.floor(state.coins)):0;
       const beforeFish=stock;
       const afterFish=Math.max(0,stock-outcome.f);
       const afterCoins=beforeCoins+outcome.netCoins;

       dealt=true;
       tradeSettled=true;
       tradeLocked=true;
       screen.dataset.dealLocked='true';
       state.crew=state.crew||{fish:0,food:0};
       state.crew.fish=afterFish;
       state.coins=afterCoins;
       syncMapHud();
       if(typeof save==='function')save();

       balance.dataset.tilt=outcome.tilt;
       screen.dataset.dealResult=outcome.tilt;
       screen.dataset.lastNetCoins=String(outcome.netCoins);
       screen.dataset.lastDebitedFish=String(outcome.f);
       screen.dataset.lastAdjustedFish=String(outcome.required);
       screen.dataset.stockLeft=String(afterFish);
       totals.fish=outcome.required;
       sync('fish');

       invBar.dataset.animState='spinning';
       const coinDone=animateReel(invCoinVal,beforeCoins,afterCoins,'up');
       const fishDone=animateReel(invFishVal,beforeFish,afterFish,'down');
       Promise.all([coinDone,fishDone]).then(()=>{
         if(token!==visitToken||!screen.open)return;
         invBar.dataset.animState='holding';
         screen.dataset.holdStartedAt=String(Date.now());
         holdTimer=setTimeout(()=>{
           holdTimer=0;
           if(token!==visitToken||!screen.open)return;
           invBar.dataset.animState='done';
           screen.close();
         },HOLD_MS);
       });
       return;
     }
     dealt=true;
     balance.dataset.tilt=outcome.tilt;
     screen.dataset.dealResult=outcome.tilt;
     screen.dataset.lastNetCoins=String(outcome.netCoins);
     screen.dataset.lastAdjustedFish=String(outcome.required);
     totals.fish=outcome.required;
     sync('fish');
   };

   totalsBar.append(coinWrap,fishWrap,dealBtn);
   topBar.append(totalsBar);
   if(invBar)topBar.append(invBar);
   menuBack(()=>screen.close(),topBar);

   const board=document.createElement('div');
   board.className='fishShopBoard';
   board.innerHTML=chalkboardSvg(rate);

   const stage=document.createElement('div');
   stage.className='fishShopStage';
   const balance=document.createElement('div');
   balance.className='fishShopBalance';
   balance.innerHTML=balanceSvg();
   stage.append(balance);

   const controls=document.createElement('div');
   controls.className='fishShopControls';
   const items=[
     {id:'coin-1',currency:'coin',step:1,label:'1 coin',art:coinIconSvg('1 coin')},
     {id:'fish-1',currency:'fish',step:1,label:'1 fish',art:lyingFishGroup(1)},
     {id:'fish-5',currency:'fish',step:5,label:'5 fish',art:lyingFishGroup(5)}
   ];
   function sync(currency){
     if(!currency||currency==='fish'){
       const next=String(totals.fish);
       if(fishTotalEl.textContent!==next)fishTotalEl.textContent=next;
     }
     if(!currency||currency==='coin'){
       const next=String(totals.coin);
       if(coinTotalEl.textContent!==next)coinTotalEl.textContent=next;
     }
   }
   for(const item of items){
     const card=document.createElement('div');
     card.className='shopControl';
     card.dataset.shopControl=item.id;
     const art=document.createElement('div');
     art.className='shopControlArt';
     art.innerHTML=item.art;
     const btns=document.createElement('div');
     btns.className='shopControlBtns';
     btns.append(
       stepButton('minus','Decrease '+item.label,()=>{
         if(tradeLocked)return;
         if(realMode&&tradeSettled){
           totals.fish=0;totals.coin=0;tradeSettled=false;dealt=false;
           delete balance.dataset.tilt;
           sync();
           return;
         }
         const next=Math.max(0,totals[item.currency]-item.step);
         if(next!==totals[item.currency]){
           totals[item.currency]=next;
           dealt=false;
           delete balance.dataset.tilt;
           sync(item.currency);
         }
       }),
       stepButton('plus','Increase '+item.label,()=>{
         if(tradeLocked)return;
         if(realMode&&tradeSettled){
           totals.fish=0;totals.coin=0;tradeSettled=false;dealt=false;
           delete balance.dataset.tilt;
           sync();
         }
         const rawNext=totals[item.currency]+item.step;
         const next=realMode&&item.currency==='fish'?Math.min(readFishStock(),rawNext):rawNext;
         if(next!==totals[item.currency]){
           totals[item.currency]=next;
           dealt=false;
           delete balance.dataset.tilt;
           sync(item.currency);
         }
       })
     );
     card.append(art,btns);
     controls.append(card);
   }
   screen.append(scene,board,topBar,stage,controls);

   // Anchor chalkboard to the upper-right stall interior below the awning/roof in the rendered backdrop.
   function positionBoard(){
     if(!screen.open)return;
     const vw=screen.clientWidth||window.innerWidth;
     const vh=screen.clientHeight||window.innerHeight;
     const natW=backdrop.naturalWidth||1344;
     const natH=backdrop.naturalHeight||756;
     const scale=Math.max(vw/natW,vh/natH);
     const imgW=natW*scale;
     const imgH=natH*scale;
     const posX=vw<=680?.6:.5;
     const posY=.36;
     const imgX=(vw-imgW)*posX;
     const imgY=(vh-imgH)*posY;
     const awningBottom=imgY+imgH*.212;
     const counterTop=imgY+imgH*.525;
     const topBottom=totalsBar.getBoundingClientRect().bottom;
     const balTop=balance.getBoundingClientRect().top;
     const margin=8;
     const maxTop=Math.min(counterTop,balTop)-8;
     const top=Math.max(awningBottom+6,topBottom+8);
     const availH=Math.max(72,maxTop-top);
     const idealLeft=imgX+imgW*.575;
     const idealRight=Math.min(vw-margin,imgX+imgW*.785);
     const maxW=vw<=680?Math.min(idealRight-idealLeft,vw*.48,225):Math.min(idealRight-idealLeft,310);
     const boardW=Math.max(148,Math.min(maxW,availH*(340/156)));
     const left=Math.max(margin,Math.min(idealLeft,vw-margin-boardW));
     board.style.width=Math.round(boardW)+'px';
     board.style.left=Math.round(left)+'px';
     board.style.top=Math.round(top)+'px';
   }
   const onResize=()=>positionBoard();
   window.addEventListener('resize',onResize);

   let scheduled=false;
   function scheduleGreeting(){
     if(scheduled||token!==visitToken||!screen.open)return;
     scheduled=true;
     speechTimer=setTimeout(()=>{
       speechTimer=0;
       if(token!==visitToken||!screen.open)return;
       if(typeof speak==='function')speak(greetingLine);
     },1000);
   }
   function start(){
     positionBoard();
     if(backdrop.complete){
       scheduleGreeting();
     }else{
       backdrop.addEventListener('load',()=>{positionBoard();scheduleGreeting()},{once:true});
       backdrop.addEventListener('error',()=>{positionBoard();scheduleGreeting()},{once:true});
     }
   }
   return {
     start,
     cleanup(){
       clearTimeout(dealPulse);
       clearTradeTimers();
       window.removeEventListener('resize',onResize);
       if(token===visitToken)cancelGreeting();
     }
   }
 }
 function open(back){
   box('Shops',[]);
   gate.classList.add('book');
   const list=block(gate,'levelList','');
   for(const [name] of shops){
     button(list,name,()=>enter(name,{mode:'dummy'}))
   }
   button(list,'God Mode',()=>enter('God Mode',{mode:'dummy'}));
   menuBack(back).focus()
 }
 function openDirectionDialog(){
   if(isAdvancedMode()||typeof state!=='object'||!state)return;
   if(typeof hush==='function')hush();
   const idxX=GameRandom.integer(4);
   const idxY=GameRandom.integer(4);
   const dirX=cardinals[idxX];
   const dirY=cardinals[idxY];
   const expected=(idxY-idxX+4)%4;
   const question=`กัปตันครับ ตอนนี้หัวเรือแล่นไปทางทิศ ${dirX} ถ้าตลาดปลาอยู่ทางทิศ ${dirY} เราต้องเลี้ยวไปทางไหนครับ`;

   const dlg=document.createElement('dialog');
   dlg.className='paper fishShopGate';
   dlg.setAttribute('aria-label','คำถามทิศทางตลาดปลา');
   dlg.dataset.dirX=dirX;
   dlg.dataset.dirY=dirY;
   dlg.dataset.expectedDelta=String(expected);

   let keepSpeech=false;
   let answered=false;
   const closeBtn=document.createElement('button');
   closeBtn.type='button';
   closeBtn.className='gateCloseBtn';
   closeBtn.setAttribute('aria-label','ปิด');
   closeBtn.textContent='×';
   closeBtn.onclick=()=>dlg.close();

   const qEl=document.createElement('p');
   qEl.className='gateQuestion';
   qEl.textContent=question;

   const choicesEl=document.createElement('div');
   choicesEl.className='gateChoices';
   for(const [label,delta] of directionChoices){
     const b=document.createElement('button');
     b.type='button';
     b.dataset.delta=String(delta);
     b.textContent=label;
     b.onclick=()=>{
       if(answered)return;
       answered=true;
       if(delta===expected){
         dlg.close();
         enter('Fish Shop',{mode:'map'});
         return;
       }
       keepSpeech=true;
       state.crew=state.crew||{fish:0,food:0};
       const curFood=Number.isFinite(state.crew.food)?state.crew.food:0;
       if(curFood>0)state.crew.food=Math.max(0,curFood-1);
       syncMapHud();
       if(typeof save==='function')save();
       dlg.close();
       if(typeof speak==='function')speak(wrongTurnLine);
     };
     choicesEl.append(b);
   }
   dlg.append(closeBtn,qEl,choicesEl);
   dlg.onclose=()=>{
     if(!keepSpeech&&typeof hush==='function')hush();
     dlg.remove();
   };
   document.body.append(dlg);
   dlg.showModal();
   if(typeof speak==='function')speak(question);
 }
 function enter(name,opts={}){
   const mode=opts.mode==='map'?'map':'dummy';
   const screen=document.createElement('dialog');
   screen.className='shopScreen';
   screen.setAttribute('aria-label',name);
   document.body.append(screen);
   let shop=null;
   screen.onclose=()=>{
     shop?.cleanup();
     screen.remove();
   };
   if(name==='Fish Shop')shop=buildFishShop(screen,mode);
   else if(name==='God Mode')shop=buildGodMode(screen);
   else menuBack(()=>screen.close(),screen);
   screen.showModal();
   shop?.start()
 }
 const fishShopBtn=typeof document==='undefined'?null:document.getElementById('fishShopBtn');
 if(fishShopBtn){
   fishShopBtn.onclick=()=>openDirectionDialog();
 }
 return {open,openFromMap:openDirectionDialog}
})();
