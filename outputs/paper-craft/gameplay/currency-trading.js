const CurrencyTrading=(()=>{
 const MAIN_SAVE_KEY='pirate-paper-v3';
 const shops=[
   ['Fish Shop','Fish','Coin'],
   ['Food Shop','Coin','Food'],
   ['Compass Shop','Compass','Cloth']
 ];
 const toNonNegInt=val=>ShopEngine.toNonNegInt(val);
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
     +eye+'</g>';
 }
 // Adapted from #fishBadge silhouette in bright white chalk over opaque slate so staggered fish stay countable.
 function chalkFishMarkup(){
   return '<g fill="#2f353b" stroke="#f5f3ea" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'
     +'<path d="M11 7Q22 -2 23 4L21 9Z"/>'
     +'<path d="M2 17C6 5 21 1 30 14Q41 3 37 16Q41 29 30 19C22 28 7 26 2 17Z"/>'
     +'<path d="M6 19Q15 21 27 19" fill="none" stroke="#f5f3ea" stroke-width="1.3" opacity=".7"/>'
     +'<path d="M15 20Q17 17 24 24Q26 30 19 27Q15 25 15 20Z"/>'
     +'<circle cx="9" cy="15" r="1.9" fill="#f5f3ea" stroke="none"/>'
     +'</g>';
 }
 // Chalk bread silhouette matching #foodBadge shape for the bakery chalkboard.
 function chalkBreadMarkup(){
   return '<g fill="#2e343a" stroke="#f6f4eb" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">'
     +'<path d="M12 22V12Q8 8 15 6L30 2Q40 0 46 8L45 22 27 32Z"/>'
     +'<path d="M12 12Q8 8 15 6L30 2Q40 0 46 8L29 15 27 32 12 27Z" fill="#f6f4eb" fill-opacity=".1"/>'
     +'<path d="M18 6Q25 6 29 11M25 4Q31 4 35 9M31 3Q37 3 41 7" fill="none" stroke-width="1.8"/>'
     +'<path d="M8 25 9 19Q21 20 25 29L24 33 14 36 2 31V27Z" fill="#2e343a"/>'
     +'<path d="M9 19Q18 18 25 29L21 31 8 23ZM2 27 10 24Q17 25 21 32L13 35Q6 33 2 27Z" fill="#f6f4eb" fill-opacity=".14"/>'
     +'</g>';
 }
 function chalkCoinMarkup(){
   return '<g stroke="#f6f4eb" stroke-linejoin="round" stroke-linecap="round">'
     +'<circle cy="3.5" r="21" fill="#f6f4eb" fill-opacity=".08" stroke-width="2" opacity=".78"/>'
     +'<circle r="21" fill="#2e343a" stroke-width="2.6"/>'
     +'<circle r="16.5" fill="none" stroke-width="1.4" stroke-dasharray="5 3.5" opacity=".82"/>'
     +'<circle r="12.5" fill="#f6f4eb" fill-opacity=".1" stroke-width="1.8"/>'
     +'<path d="M-9 6L3-11M-2 10L8-7" stroke-width="2" opacity=".78"/>'
     +'<path d="M-12-8Q-8-14-1-16" fill="none" stroke-width="2.1" opacity=".9"/>'
     +'</g>';
 }
 function chalkboardFrame(ariaLabel,leftSvg,rightSvg){
   return `<svg viewBox="0 0 340 156" role="img" aria-label="${ariaLabel}">
    <rect x="6" y="6" width="328" height="144" rx="14" fill="#c9894b" stroke="#7d4a1e" stroke-width="3.5"/>
    <rect x="17" y="16" width="306" height="122" rx="8" fill="#2e343a" stroke="#533115" stroke-width="2.5"/>
    <circle cx="24" cy="12" r="3" fill="#6b3d17"/>
    <circle cx="316" cy="12" r="3" fill="#6b3d17"/>
    <path d="M25 25Q90 21 155 26M220 128Q275 131 312 124" stroke="#ffffff" stroke-width="2" opacity=".08" fill="none" stroke-linecap="round"/>
    ${leftSvg}
    <g class="chalkEquals" stroke="#f7f5ed" stroke-width="6.5" stroke-linecap="round">
     <path d="M108 68H132"/>
     <path d="M108 86H132"/>
    </g>
    ${rightSvg}
    <rect x="256" y="138" width="24" height="6" rx="2.5" fill="#f4f1e6" stroke="#b9b2a1" stroke-width="1.2"/>
   </svg>`;
 }
 // Wall-mounted chalkboard showing 1 coin = X fish in chalk artwork, with X fish staggered diagonally.
 function fishChalkboardSvg(count){
   const layout=count<=2
     ?{scale:1.45,x0:166,y0:40,dx:44,dy:24}
     :count===3
     ?{scale:1.3,x0:148,y0:32,dx:42,dy:21}
     :{scale:1.18,x0:140,y0:25,dx:35,dy:18};
   const fishItems=Array.from({length:count},(_,i)=>{
     const x=layout.x0+i*layout.dx;
     const y=layout.y0+i*layout.dy;
     return `<g class="chalkFish" data-chalk-fish="${i+1}" transform="translate(${x} ${y}) scale(${layout.scale})">${chalkFishMarkup()}</g>`;
   }).join('');
   const leftCoin=`<g class="chalkCoin" transform="translate(64 78)" stroke="#f6f4eb" stroke-linejoin="round" stroke-linecap="round">
     <circle cy="5" r="30" fill="#f6f4eb" fill-opacity=".08" stroke-width="2.4" opacity=".75"/>
     <path d="M-17 28v4M-9 32v4M0 33.5v4M9 32v4M17 28v4" stroke-width="2" opacity=".75"/>
     <circle r="30" fill="#2e343a" stroke-width="3"/>
     <circle r="24.5" fill="none" stroke-width="1.6" stroke-dasharray="6 4" opacity=".82"/>
     <circle r="19" fill="#f6f4eb" fill-opacity=".1" stroke-width="2.2"/>
     <path d="M-13 9L4-16M-4 14L12-11" stroke-width="2.4" opacity=".78"/>
     <path d="M-17-12Q-12-21-2-23" fill="none" stroke-width="2.6" opacity=".9"/>
    </g>`;
   const rightFish=`<g class="chalkFishGroup" data-fish-count="${count}">${fishItems}</g>`;
   return chalkboardFrame(`1 เหรียญทอง เท่ากับ ปลา ${count} ตัว`,leftCoin,rightFish);
 }
 // Wall-mounted chalkboard showing 1 bread = X coins in chalk artwork, with X coins staggered diagonally.
 function foodChalkboardSvg(count){
   const layout=count<=2
     ?{scale:1.12,x0:182,y0:62,dx:74,dy:24}
     :count===3
     ?{scale:1.02,x0:172,y0:52,dx:54,dy:22}
     :{scale:.94,x0:166,y0:48,dx:42,dy:19};
   const coinItems=Array.from({length:count},(_,i)=>{
     const x=layout.x0+i*layout.dx;
     const y=layout.y0+i*layout.dy;
     return `<g class="chalkCoinItem" data-chalk-coin="${i+1}" transform="translate(${x} ${y}) scale(${layout.scale})">${chalkCoinMarkup()}</g>`;
   }).join('');
   const leftBread=`<g class="chalkBread" transform="translate(30 47) scale(1.52)">${chalkBreadMarkup()}</g>`;
   const rightCoins=`<g class="chalkCoinGroup" data-coin-count="${count}">${coinItems}</g>`;
   return chalkboardFrame(`ขนมปัง 1 ชิ้น เท่ากับ ${count} เหรียญทอง`,leftBread,rightCoins);
 }
 // Adapted from art/gold-coin.js palette and sheen for upright icon or flat pan coin.
 function coinSvgInner(){
   return '<circle cx="90" cy="96" r="72" fill="#e98210" stroke="#804113" stroke-width="5"/>'
     +'<path d="M48 147v7M62 154v7M76 158v7M90 160v7M104 158v7M118 154v7M132 147v7" stroke="#b35912" stroke-width="4.5"/>'
     +'<circle cx="90" cy="87" r="72" fill="#ffce28" stroke="#8f4815" stroke-width="5"/>'
     +'<circle cx="90" cy="87" r="65" fill="none" stroke="#fff6a0" stroke-width="4"/>'
     +'<circle cx="90" cy="87" r="54" fill="#ffac17" stroke="#dd7610" stroke-width="4"/>'
     +'<path d="M39 112Q90 174 141 112" fill="none" stroke="#ffe671" stroke-width="4"/>'
     +'<path d="M38 97A53 53 0 0 1 95 34L44 113Z M49 121L104 36L116 41L58 130Z" fill="#ffce38"/>'
     +'<path d="M36 60Q46 37 70 30" fill="none" stroke="#fffde0" stroke-width="6"/>';
 }
 function coinIconSvg(label='เหรียญทอง'){
   return `<svg viewBox="0 0 180 180" role="img" aria-label="${label}" stroke-linejoin="round" stroke-linecap="round">${coinSvgInner()}</svg>`;
 }
 function coinGroupSvg(count){
   if(count===1)return coinIconSvg('1 coin');
   return `<svg viewBox="0 0 132 64" role="img" aria-label="5 coins" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="44" cy="27" rx="14" ry="2.6" fill="#7a4c20" opacity=".16"/>
    <ellipse cx="88" cy="27" rx="14" ry="2.6" fill="#7a4c20" opacity=".16"/>
    <ellipse cx="22" cy="58" rx="14" ry="2.8" fill="#7a4c20" opacity=".18"/>
    <ellipse cx="66" cy="58" rx="14" ry="2.8" fill="#7a4c20" opacity=".18"/>
    <ellipse cx="110" cy="58" rx="14" ry="2.8" fill="#7a4c20" opacity=".18"/>
    <g transform="translate(29 -1) scale(.165)">${coinSvgInner()}</g>
    <g transform="translate(73 -1) scale(.165)">${coinSvgInner()}</g>
    <g transform="translate(7 29) scale(.165)">${coinSvgInner()}</g>
    <g transform="translate(51 29) scale(.165)">${coinSvgInner()}</g>
    <g transform="translate(95 29) scale(.165)">${coinSvgInner()}</g>
   </svg>`;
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
   </svg>`;
 }
 function fishIconSvg(label='ปลาสะสม'){
   return `<svg viewBox="0 0 40 30" role="img" aria-label="${label}">${fishMarkup(false)}</svg>`;
 }
 function compassIconSvg(label='เข็มทิศ'){
   if(typeof PrizeCompass!=='undefined'&&PrizeCompass.badge){
     return PrizeCompass.badge.replace('<svg ',`<svg role="img" aria-label="${label}" `);
   }
   return `<svg viewBox="-80 -80 160 165" role="img" aria-label="${label}"><circle r="77" fill="#ffcc25" stroke="#924515" stroke-width="4"/></svg>`;
 }
 function breadSvgInner(){
   return '<path fill="#d58f65" d="M12 22V12Q8 8 15 6L30 2Q40 0 46 8L45 22 27 32Z"/>'
     +'<path fill="#f7be71" d="M12 12Q8 8 15 6L30 2Q40 0 46 8L29 15 27 32 12 27Z"/>'
     +'<path fill="#fff0bf" d="M14 24V12Q10 8 16 8Q24 8 28 14L26 16V29Z"/>'
     +'<path fill="#9e482d" stroke="none" d="M18 5Q25 5 29 11Q23 6 18 5M24 4Q31 3 35 9Q29 5 24 4M31 2Q38 2 41 7Z"/>'
     +'<path fill="#f5b361" d="M8 25 9 19Q21 20 25 29L24 33 14 36 2 31V27Z"/>'
     +'<path fill="#ffedb6" d="M9 19Q18 18 25 29L21 31 8 23ZM2 27 10 24Q17 25 21 32L13 35Q6 33 2 27Z"/>'
     +'<path stroke="#ac5d40" stroke-width="2.5" stroke-linecap="round" d="M34 18h0m6-4h0m-5 10h0"/>'
     +'<path stroke="#e9ae59" stroke-width="2" stroke-linecap="round" d="M18 13h0m5 5h0M11 29h0"/>';
 }
 function breadIconSvg(label='อาหาร'){
   return `<svg viewBox="0 0 48 38" role="img" aria-label="${label}" stroke="#682821" stroke-width="1.6" stroke-linejoin="round">${breadSvgInner()}</svg>`;
 }
 function flatCoinPanArt(cx=100,cy=84){
   return `<g aria-label="coin on pan">
      <ellipse cx="${cx}" cy="${cy+8}" rx="34" ry="11.5" fill="#5e4012" opacity=".24" stroke="none"/>
      <path d="M${cx-32} ${cy+1}V${cy+6}A32 13.5 0 0 0 ${cx+32} ${cy+6}V${cy+1}Z" fill="#e98210" stroke="#804113" stroke-width="2.4"/>
      <path d="M${cx-23} ${cy+11}v4M${cx-12} ${cy+13.5}v4M${cx} ${cy+14.5}v4M${cx+12} ${cy+13.5}v4M${cx+23} ${cy+11}v4" stroke="#b35912" stroke-width="2.2"/>
      <g transform="translate(${cx} ${cy}) scale(1 .42)">
       <circle r="32" fill="#ffce28" stroke="#8f4815" stroke-width="4.2"/>
       <circle r="27.5" fill="none" stroke="#fff6a0" stroke-width="3.2"/>
       <circle r="22" fill="#ffac17" stroke="#dd7610" stroke-width="3"/>
       <path d="M-21 4A22 22 0 0 1 3-22L-18 11Z M-16 14L7-21L13-18L-12 18Z" fill="#ffce38" stroke="none"/>
       <path d="M-22-11Q-17-22-6-25" fill="none" stroke="#fffde0" stroke-width="4.2"/>
      </g>
     </g>`;
 }
 // Shared two-pan cartoon balance scale frame with configurable left (output) and right (input) pan items.
 function balanceFrameSvg(ariaLabel,leftPanContent,rightPanContent){
   return `<svg viewBox="0 0 380 212" role="img" aria-label="${ariaLabel}">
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
     ${leftPanContent}
     <path d="M210 95H364V101Q364 105 358 105H216Q210 105 210 101Z" fill="#9fb3c5"/>
     <path d="M223 68Q226 64 232 64H342Q348 64 351 68L365 94Q367 98 361 98H213Q207 98 209 94Z" fill="#eaf2f9"/>
     <path d="M234 69H274L250 94H218Z" fill="#ffffff" opacity=".55" stroke="none"/>
     ${rightPanContent}
     </g>
    </g>
   </svg>`;
 }
 function fishBalanceSvg(){
   const rightFish=`<g aria-label="fish on right pan">
      <ellipse cx="288" cy="87" rx="43" ry="7.5" fill="#466075" opacity=".24" stroke="none"/>
      <g transform="translate(244 55) scale(2.15 1.38)">${fishMarkup(true)}</g>
     </g>`;
   return balanceFrameSvg('ตราชั่งสองถาด ฝั่งซ้ายเหรียญทอง ฝั่งขวาปลา',flatCoinPanArt(100,84),rightFish);
 }
 function foodBalanceSvg(){
   const leftBread=`<g aria-label="bread on left pan">
      <ellipse cx="100" cy="92" rx="40" ry="10" fill="#5e4012" opacity=".24" stroke="none"/>
      <g transform="translate(60 50) scale(1.68)" stroke="#682821" stroke-width="1.5" stroke-linejoin="round">${breadSvgInner()}</g>
     </g>`;
   const rightCoins=`<g aria-label="coins on right pan">
      <ellipse cx="288" cy="87" rx="46" ry="9" fill="#466075" opacity=".24" stroke="none"/>
      <g transform="translate(270 76) scale(.68 .48)">${flatCoinPanArt(0,0)}</g>
      <g transform="translate(306 72) scale(.68 .48)">${flatCoinPanArt(0,0)}</g>
      <g transform="translate(288 83) scale(.68 .48)">${flatCoinPanArt(0,0)}</g>
     </g>`;
   return balanceFrameSvg('ตราชั่งสองถาด ฝั่งซ้ายขนมปัง ฝั่งขวาเหรียญทอง',leftBread,rightCoins);
 }
 function lyingFishGroup(count){
   if(count===1){
     return `<svg viewBox="0 0 84 50" role="img" aria-label="1 fish">
      <ellipse cx="42" cy="40" rx="20" ry="3.5" fill="#7a4c20" opacity=".18"/>
      <g transform="translate(22 10)">${fishMarkup(true)}</g>
     </svg>`;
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
   </svg>`;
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
   return b;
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
   return {start(){},cleanup(){}};
 }

 const tradeShopConfigs={
   'Fish Shop':{
     id:'fish',
     className:'',
     destination:'ตลาดปลา',
     gateLabel:'คำถามทิศทางตลาดปลา',
     backdrop:'art/fish-shop.png',
     backdropAlt:'Cartoon fish market stall with a merchant and fish lying in rows',
     inventoryAria:'คลังเหรียญทองและปลาปัจจุบัน',
     rateMin:()=>typeof fish_conversion_min==='number'?fish_conversion_min:2,
     rateMax:()=>typeof fish_conversion_max==='number'?fish_conversion_max:4,
     greetingLine:rate=>`จะเอาปลามาขายกี่ตัวดีครับ วันนี้ ปลา ${rate} ตัวแลกได้ 1 เหรียญทอง`,
     datasetKeys:{net:'lastNetCoins',debited:'lastDebitedFish',adjusted:'lastAdjustedFish'},
     output:{
       key:'coin',
       totalAria:'Coin total',
       invAria:'เหรียญในคลัง',
       icon:label=>coinIconSvg(label),
       read:()=>typeof state==='object'&&state?state.coins:0,
       write:val=>{if(typeof state==='object'&&state)state.coins=toNonNegInt(val);}
     },
     input:{
       key:'fish',
       totalAria:'Fish total',
       invAria:'ปลาในคลัง',
       icon:label=>fishIconSvg(label),
       read:()=>typeof state==='object'&&state?.crew?state.crew.fish:0,
       write:val=>{
         if(typeof state==='object'&&state){
           state.crew=state.crew||{fish:0,food:0};
           state.crew.fish=toNonNegInt(val);
         }
       }
     },
     controls:[
       {id:'coin-1',slot:'left',currency:'coin',step:1,label:'1 coin',art:coinIconSvg('1 coin')},
       {id:'fish-1',slot:'right-1',currency:'fish',step:1,label:'1 fish',art:lyingFishGroup(1)},
       {id:'fish-5',slot:'right-2',currency:'fish',step:5,label:'5 fish',art:lyingFishGroup(5)}
     ],
     chalkboardSvg:fishChalkboardSvg,
     balanceSvg:fishBalanceSvg
   },
   'Food Shop':{
     id:'food',
     className:'foodShop',
     destination:'ร้านขายขนมปัง',
     gateLabel:'คำถามทิศทางร้านขายขนมปัง',
     backdrop:'art/food-shop.png',
     backdropAlt:'Cartoon bakery stall with a smiling baker and trays of bread',
     inventoryAria:'คลังขนมปังและเหรียญทองปัจจุบัน',
     rateMin:()=>typeof food_conversion_min==='number'?food_conversion_min:2,
     rateMax:()=>typeof food_conversion_max==='number'?food_conversion_max:4,
     greetingLine:rate=>`จะเอาขนมปังกี่ชิ้นดีครับ วันนี้ ขนมปัง 1 ชิ้นราคา ${rate} เหรียญทอง`,
     datasetKeys:{net:'lastNetFood',debited:'lastDebitedCoins',adjusted:'lastAdjustedCoins'},
     output:{
       key:'food',
       totalAria:'Bread total',
       invAria:'ขนมปังในคลัง',
       icon:label=>breadIconSvg(label),
       read:()=>typeof state==='object'&&state?.crew?state.crew.food:0,
       write:val=>{
         if(typeof state==='object'&&state){
           state.crew=state.crew||{fish:0,food:0};
           state.crew.food=toNonNegInt(val);
         }
       }
     },
     input:{
       key:'coin',
       totalAria:'Coin total',
       invAria:'เหรียญในคลัง',
       icon:label=>coinIconSvg(label),
       read:()=>typeof state==='object'&&state?state.coins:0,
       write:val=>{if(typeof state==='object'&&state)state.coins=toNonNegInt(val);}
     },
     controls:[
       {id:'food-1',slot:'left',currency:'food',step:1,label:'1 bread',art:breadIconSvg('1 bread')},
       {id:'coin-1',slot:'right-1',currency:'coin',step:1,label:'1 coin',art:coinGroupSvg(1)},
       {id:'coin-5',slot:'right-2',currency:'coin',step:5,label:'5 coins',art:coinGroupSvg(5)}
     ],
     chalkboardSvg:foodChalkboardSvg,
     balanceSvg:foodBalanceSvg
   }
 };

 const shopUiHelpers={dealIconSvg,stepButton};

 function open(back){
   box('Shops',[]);
   gate.classList.add('book');
   const list=block(gate,'levelList','');
   for(const [name] of shops){
     button(list,name,()=>enter(name,{mode:'dummy'}));
   }
   button(list,'God Mode',()=>enter('God Mode',{mode:'dummy'}));
   menuBack(back).focus();
 }
 function openDirectionDialog(shopName='Fish Shop'){
   const cfg=tradeShopConfigs[shopName];
   if(!cfg)return;
   ShopEngine.openDirectionGate(cfg,()=>enter(shopName,{mode:'map'}));
 }
 function enter(name,opts={}){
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
   if(tradeShopConfigs[name])shop=ShopEngine.buildTradeShop(screen,tradeShopConfigs[name],mode,shopUiHelpers);
   else if(name==='God Mode')shop=buildGodMode(screen);
   else menuBack(()=>screen.close(),screen);
   screen.showModal();
   shop?.start();
 }

 const fishShopBtn=typeof document==='undefined'?null:document.getElementById('fishShopBtn');
 if(fishShopBtn){
   fishShopBtn.onclick=()=>openDirectionDialog('Fish Shop');
 }
 const foodShopBtn=typeof document==='undefined'?null:document.getElementById('foodShopBtn');
 if(foodShopBtn){
   foodShopBtn.onclick=()=>openDirectionDialog('Food Shop');
 }
 return {
   open,
   openFromMap:(shopName='Fish Shop')=>openDirectionDialog(shopName),
   openFoodFromMap:()=>openDirectionDialog('Food Shop'),
   configs:tradeShopConfigs
 };
})();
