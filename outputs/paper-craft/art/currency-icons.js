const CurrencyIcons=(()=>{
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
 return {fishMarkup,coinSvgInner,coinIconSvg,fishIconSvg,compassIconSvg,breadSvgInner,breadIconSvg}
})();
