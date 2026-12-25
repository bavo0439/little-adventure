const ShopArt=(()=>{
 const {fishMarkup,breadSvgInner,coinSvgInner,coinIconSvg}=CurrencyIcons;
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
 function directionCueSvg(delta){
   const arrow={
     0:`<path class="cueArrowBg" d="M34 46V12"/><path class="cueArrowFg" d="M34 46V12"/><path class="cueArrowHead" d="M26 19L34 8L42 19Z"/>`,
     1:`<path class="cueArrowBg" d="M24 46V31Q24 19 36 19H50"/><path class="cueArrowFg" d="M24 46V31Q24 19 36 19H50"/><path class="cueArrowHead" d="M46 11L58 19L46 27Z"/>`,
     2:`<path class="cueArrowBg" d="M23 44V20A11 11 0 0 1 45 20V38"/><path class="cueArrowFg" d="M23 44V20A11 11 0 0 1 45 20V38"/><path class="cueArrowHead" d="M37 35L45 47L53 35Z"/>`,
     3:`<path class="cueArrowBg" d="M44 46V31Q44 19 32 19H18"/><path class="cueArrowFg" d="M44 46V31Q44 19 32 19H18"/><path class="cueArrowHead" d="M22 11L10 19L22 27Z"/>`
   }[delta]||'';
   const shipX={0:34,1:24,2:23,3:44}[delta]??34;
   const shipY={0:37,1:36,2:35,3:36}[delta]??36;
   return `<svg class="gateChoiceCue" data-cue-delta="${delta}" viewBox="0 0 68 56" aria-hidden="true">`+
     `<ellipse cx="34" cy="30" rx="29" ry="22" fill="#d9f0ee" opacity=".68"/>`+
     arrow+
     `<g transform="translate(${shipX} ${shipY})">`+
       `<path d="M0 -13L8 -1V10L4 12H-4L-8 -1Z" fill="#8b5526" stroke="#4f2d11" stroke-width="1.8" stroke-linejoin="round"/>`+
       `<path d="M0 -9L5 -1V7H-5V-1Z" fill="#c78a4e"/>`+
       `<path d="M-7 1Q0 -5 7 1" fill="#fffaf0" stroke="#c8b08a" stroke-width="1.3"/>`+
       `<circle cx="0" cy="1" r="1.6" fill="#4f2d11"/>`+
     `</g></svg>`;
 }
 return {fishChalkboardSvg,foodChalkboardSvg,fishBalanceSvg,foodBalanceSvg,lyingFishGroup,coinGroupSvg,dealIconSvg,directionCueSvg}
})();
