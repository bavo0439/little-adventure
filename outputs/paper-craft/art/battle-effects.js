// Local effects use the fighter's own bounds, so the contact point follows resizing.
const BattleEffects=(()=>{
 const sparks=Array.from({length:12},(_,i)=>{
  const a=i*Math.PI/6,r=i%2?40:47;
  return `<i style="--x:${Math.cos(a)*r}%;--y:${Math.sin(a)*r}%;--delay:${i%3*35}ms"></i>`
 }).join('');
 const impact=`<div class="impact" aria-hidden="true"><svg viewBox="0 0 140 140">
 <path fill="#e23e17" stroke="#972616" stroke-width="3" stroke-linejoin="round" d="M27 102Q0 84 21 49L37 64Q27 32 51 17Q48 39 62 44Q83 27 73 2Q113 26 98 62Q116 54 115 35Q142 74 116 99Q87 136 27 102Z"/>
 <path fill="#ff9e12" d="M32 96Q17 78 31 69L47 80Q39 57 50 43L63 64Q84 46 85 26Q99 53 90 75L112 61Q123 84 104 102Q65 131 32 96Z"/>
 <path fill="#fff69a" d="M47 96L33 87L56 89L54 68L66 80L79 54L81 79L100 76L88 93L100 98L77 103L69 115L61 103L40 106Z"/>
 </svg>${sparks}</div>`;
 const slash=`<svg class="swordTrail" aria-hidden="true" viewBox="0 0 100 100">
 <path fill="#29dfff" d="M13 4Q96 5 77 88Q79 33 13 4"/>
 <path fill="#f4ffff" d="M16 5Q90 8 79 82Q82 25 16 5M40 3Q73 9 83 38Q69 14 40 3"/>
 </svg>`;
 // Large diagonal marks keep the expression legible at phone size.
 const down=`<svg class="captainDownArt" viewBox="0 0 1966 800" role="img" aria-label="กัปตันน้อยนอนตาเป็นกากบาท">
  ${LittleHero.fallen(`<image href="art/captain-down.png" width="1966" height="800"/>
  <g fill="#ffbf8c" stroke-linecap="round">
   <circle cx="561" cy="430" r="47"/>
   <circle cx="649" cy="339" r="47"/>
   <path fill="none" stroke="#35182a" stroke-width="25" d="M529 398l64 64M529 462l64-64M617 307l64 64M617 371l64-64"/>
  </g>`)}
 </svg>`;
 function attach(hero){
  if(hero.querySelector('.bladeHand'))return;
  hero.querySelector('.duelCaptain').innerHTML=LittleHero.armed('duelCaptain');
  hero.insertAdjacentHTML('beforeend',slash+down+impact)
 }
 function swing(hero){
  hero.classList.remove('swing');
  void hero.offsetWidth;
  hero.classList.add('swing')
 }
 return {attach,swing}
})();
