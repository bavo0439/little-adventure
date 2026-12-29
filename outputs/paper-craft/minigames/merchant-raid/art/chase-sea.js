// Local paper layers. 3rd-person curved-horizon chase view. Both ships retain the map's waterline pivot and sail rigging.
const chaseSea = `
<svg class="mrDefs" aria-hidden="true">
 <defs>
  <g id="wave"><path fill="#65c9de" d="M-46 0Q-19 6 0-10Q17 5 46 0Q23 14 0 1Q-22 14-46 0"/><path fill="#e4ffff" d="M-46 0Q-19 6 0-10Q17 5 46 0Q20 9 0-6Q-20 9-46 0"/></g>
  <g id="mcCloud">
   <path fill="#f7fdff" d="M-64 14Q-74 2-56-6Q-48-26-24-22Q-8-38 18-24Q42-32 52-8Q72-4 66 14Z"/>
   <path fill="#d8f2f9" d="M-60 12Q0 18 64 12Q62 18 0 20Q-58 18-60 12Z"/>
   <path fill="#ffffff" opacity=".8" d="M-48-4Q-42-18-24-16Q-10-28 10-18Q-14-14-48-4Z"/>
  </g>
  <g id="mcStone" stroke-linejoin="round">
   <path fill="#565475" stroke="#363e61" stroke-width="3" d="M-39 0L-31-31L-16-51L5-57L27-35L36-3L18 6L-14 8Z"/>
   <path fill="#9892a7" d="M-37-2L-29-31L-15-49L4-55L-6-32L-11-7Z"/>
   <path fill="#cdc5c0" d="M-29-31L-15-49L4-55L15-42L-4-35Z"/>
   <path fill="#767692" d="M-11-7L-5-32L15-42L22-28L12-9Z"/>
   <path fill="#fff4ce" d="M-26-34L-15-49L4-55L-10-46Z"/>
  </g>
  <g id="mcMountain">
   <ellipse rx="111" ry="23" fill="#086584" opacity=".6"/>
   <ellipse cy="-5" rx="108" ry="21" fill="#99f6e8"/>
   <ellipse cy="-8" rx="98" ry="17" fill="#ffda89"/>
   <use href="#mcStone" transform="translate(-53 -15) scale(1.23 1.65)"/>
   <use href="#mcStone" transform="translate(0 -14) scale(1.55 2.38)"/>
   <path d="M-30-111L-23-135L8-150L31-118L11-126L2-110L-10-122Z" fill="#fff6de"/>
   <use href="#mcStone" transform="translate(54 -9) scale(1.1 1.35)"/>
   <path d="M-88-9Q-89-34-65-31Q-52-58-33-35Q-9-45 0-18Q16-41 38-28Q60-37 72-9Q-8 12-88-9" fill="#327751"/>
   <path d="M-85-14Q-84-32-65-28Q-52-54-33-31Q-13-42-4-21Q-37-27-48-14Z" fill="#90c942"/>
   <use href="#mcStone" transform="translate(31 -5) scale(.52)"/>
   <use href="#wave" transform="translate(-52 6)"/>
   <use href="#wave" transform="translate(52 10)"/>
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
<div class="mcSky" aria-hidden="true">
 <div class="mcSun"></div>
 <div class="mcClouds">
  <div><svg viewBox="-80 -44 160 70"><use href="#mcCloud"/></svg></div>
  <div><svg viewBox="-80 -44 160 70"><use href="#mcCloud"/></svg></div>
  <div><svg viewBox="-80 -44 160 70"><use href="#mcCloud"/></svg></div>
 </div>
 <svg class="mcFarIsles" viewBox="0 0 1000 120" preserveAspectRatio="xMidYMax slice">
  <path fill="#5eaec2" opacity=".5" d="M60 120Q110 74 160 88Q205 62 248 120ZM740 120Q790 66 845 92Q895 72 940 120Z"/>
  <path fill="#7fd0d6" opacity=".6" d="M40 120Q92 92 145 102Q188 86 230 120ZM430 120Q470 94 520 120ZM770 120Q825 88 885 105Q920 96 960 120Z"/>
 </svg>
</div>
<div class="mcOceanDome" aria-hidden="true">
 <div class="mcRipples">
  <span class="mcWave"></span>
  <span class="mcWave"></span>
  <span class="mcWave"></span>
  <span class="mcWave"></span>
  <span class="mcWave"></span>
  <span class="mcWave"></span>
 </div>
</div>
<div class="mcCurrent" aria-hidden="true">
 ${['Isle','Reef','Reef','Isle'].map(type => `<div><svg viewBox="-120 -155 240 200"><use href="#mc${type}"/></svg></div>`).join('')}
</div>
<div class="mcCourse">
 <svg class="mcPeak mcWest" viewBox="-114 -154 228 180" aria-hidden="true"><use href="#mcMountain"/></svg>
 <svg class="mcPeak mcEast" viewBox="-114 -154 228 180" aria-hidden="true"><use href="#mcMountain" transform="scale(-1 1)"/></svg>
 <div class="mcMerchantPath"><div class="mcTarget"><svg viewBox="-145 -200 290 234" aria-label="เรือสินค้า" role="img">${MerchantShip.markup}</svg></div></div>
 <svg class="mcRock" hidden viewBox="-90 -75 180 98" aria-hidden="true"><use href="#mcReef"/></svg>
 <svg class="mcSand" viewBox="-110 -40 220 80" aria-hidden="true">
  <ellipse rx="105" ry="31" fill="#8bf8dc" opacity=".62"/>
  <path fill="#dd9844" d="M-90 2Q-45-44 32-19Q58-19 91 5Q7 38-90 2"/>
  <path fill="#ffdf88" d="M-90 2Q-45-46 32-22Q60-26 91 5Q42 16-1 11Q-51 14-90 2"/>
  <path fill="#fff4bf" d="M-72-4Q-25-39 33-20Q-21-24-72-4"/>
  <path d="M-54 1l8-2m11 6h5m65-8h6m6 8h9" fill="none" stroke="#cb8735" stroke-width="3" stroke-linecap="round"/>
  <use href="#wave" transform="translate(-55 10) scale(.9 .6)"/>
  <use href="#wave" transform="translate(47 13) scale(1 .6)"/>
 </svg>
 <div class="mcPlayer"><svg viewBox="-145 -224 290 258" aria-label="เรือโจรสลัด" role="img">${pirateShip}</svg></div>
</div>`;