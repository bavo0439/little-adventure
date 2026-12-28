// Local paper layers. Both ships retain the map's waterline pivot and sail rigging.
const chaseSea = `
<svg class="mrDefs" aria-hidden="true">
 <defs>
  <g id="wave"><path fill="#65c9de" d="M-46 0Q-19 6 0-10Q17 5 46 0Q23 14 0 1Q-22 14-46 0"/><path fill="#e4ffff" d="M-46 0Q-19 6 0-10Q17 5 46 0Q20 9 0-6Q-20 9-46 0"/></g>
  <g id="mcStone" stroke-linejoin="round">
   <path fill="#565475" stroke="#363e61" stroke-width="3" d="M-39 0L-31-31L-16-51L5-57L27-35L36-3L18 6L-14 8Z"/>
   <path fill="#9892a7" d="M-37-2L-29-31L-15-49L4-55L-6-32L-11-7Z"/>
   <path fill="#cdc5c0" d="M-29-31L-15-49L4-55L15-42L-4-35Z"/>
   <path fill="#767692" d="M-11-7L-5-32L15-42L22-28L12-9Z"/>
   <path fill="#fff4ce" d="M-26-34L-15-49L4-55L-10-46Z"/>
  </g>
  <g id="mcReef">
   <ellipse rx="85" ry="19" fill="#086584" opacity=".55"/>
   <ellipse cy="-4" rx="79" ry="16" fill="#6de0dc"/>
   <use href="#mcStone" transform="translate(31 -8) scale(.86)"/>
   <use href="#mcStone" transform="translate(-15) scale(1.2)"/>
   <use href="#mcStone" transform="translate(-54 2) scale(.48)"/>
   <path d="M20 5Q17-11 25-24M21-6Q35-9 35-18M21-13L13-22" fill="none" stroke="#ff795e" stroke-width="6" stroke-linecap="round"/>
   <use href="#wave" transform="translate(-37 5) scale(1 .7)"/>
   <use href="#wave" transform="translate(40 7) scale(.9 .6)"/>
   <g fill="#ecffff"><circle cx="68" cy="-12" r="4"/><circle cx="-76" cy="-8" r="3"/><circle cx="-68" cy="-17" r="2"/></g>
  </g>
  <g id="mcLeaf"><path fill="#337948" d="M0 0Q25-50 67-8L50-8L45-16L44-8L23-10Z"/><path fill="#9ed94c" d="M0 0Q25-53 67-8Q28-29 0 0"/></g>
  <g id="mcPalm">
   <path d="M0 0Q14-39-13-84" fill="none" stroke="#87411f" stroke-width="14"/>
   <path d="M-2 0Q12-39-15-84" fill="none" stroke="#eda348" stroke-width="8" stroke-dasharray="10 3"/>
   <g transform="translate(-13 -80)">
    <use href="#mcLeaf" transform="rotate(-36)"/><use href="#mcLeaf" transform="scale(-1 1) rotate(-25)"/>
    <use href="#mcLeaf" transform="rotate(22)"/><use href="#mcLeaf" transform="scale(-1 1) rotate(40)"/>
    <circle r="8" fill="#884124"/><circle cx="10" cy="4" r="7" fill="#b5682d"/>
   </g>
  </g>
  <g id="mcIsle">
   <ellipse rx="117" ry="38" fill="#44d5cc"/><ellipse rx="106" ry="32" fill="#dcffff"/>
   <ellipse rx="98" ry="27" fill="#d89841"/><ellipse cy="-6" rx="98" ry="26" fill="#ffe195"/>
   <ellipse cy="-13" rx="75" ry="18" fill="#80bd48"/>
   <use href="#mcPalm" transform="translate(-18 -14)"/>
   <use href="#mcPalm" transform="translate(17 -10) rotate(24) scale(.74)"/>
   <use href="#mcStone" transform="translate(53 0) scale(.5)"/>
   <use href="#mcStone" transform="translate(30 5) scale(.33)"/>
   <path fill="#ff8659" d="M-42 3l4 6 8-2-5 6 3 7-8-4-7 4 2-8-6-5 8 2Z"/>
   <use href="#wave" transform="translate(5 28)"/>
  </g>
 </defs>
</svg>
<div class="mcCurrent" aria-hidden="true">
 ${['Isle','Reef','Reef','Isle'].map(type => `<svg viewBox="-120 -155 240 200"><use href="#mc${type}"/></svg>`).join('')}
</div>
<div class="mcCourse">
 <div class="mcTarget"><svg viewBox="-145 -200 290 234" aria-label="เรือสินค้า" role="img">${MerchantShip.markup}</svg></div>
 <svg class="mcRock" hidden viewBox="-90 -75 180 98" aria-hidden="true"><use href="#mcReef"/></svg>
 <div class="mcPlayer"><svg viewBox="-145 -224 290 258" aria-label="เรือโจรสลัด" role="img">${pirateShip}</svg></div>
</div>`;
