// Shared vector parts for the reward coin. Only the shimmer and glints move.
const GoldCoinArt=(()=>{
 const glints=[[36,52,1],[191,31,.75],[201,131,1],[32,153,.65],[151,175,.6]].map(([x,y,k],i)=>
  `<g transform="translate(${x} ${y}) scale(${k})"><path class="coinGlint" style="animation-delay:-${i*.33}s" d="M0-18Q2-2 14 0Q2 2 0 18Q-2 2-14 0Q-2-2 0-18" fill="#fffde5" stroke="#f8ac16" stroke-width="1.6"/></g>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" role="img" aria-label="เหรียญทอง">
 <defs><clipPath id="coinRim"><circle cx="110" cy="93" r="72"/></clipPath></defs>
 <ellipse cx="110" cy="184" rx="53" ry="6" fill="#d99131" opacity=".24"/>
 <g class="coinFloat" stroke-linejoin="round" stroke-linecap="round">
 <circle cx="110" cy="102" r="75" fill="#e98210" stroke="#804113" stroke-width="4"/>
 <path d="M66 155v7M80 162v7M95 166v7M110 168v7M125 166v7M140 162v7M154 155v7" stroke="#b35912" stroke-width="4"/>
 <circle cx="110" cy="93" r="75" fill="#ffce28" stroke="#8f4815" stroke-width="4"/>
 <circle cx="110" cy="93" r="69" fill="none" stroke="#fff6a0" stroke-width="4"/>
 <circle cx="110" cy="93" r="58" fill="#ffac17" stroke="#dd7610" stroke-width="4"/>
 <path d="M57 119Q111 185 163 119" fill="none" stroke="#ffe671" stroke-width="4"/>
 <path d="M55 103A56 56 0 0 1 116 37L61 120Z M67 128L125 39L137 44L76 137Z" fill="#ffce38"/>
 <path d="M53 65Q63 41 89 34" fill="none" stroke="#fffde0" stroke-width="6"/>
 <g clip-path="url(#coinRim)"><path class="coinSweep" fill="#fff" opacity=".45" d="M-60 170L15 12H37L-38 170ZM-30 170L45 12H51L-24 170Z"/></g>
 </g>${glints}</svg>`
})();
