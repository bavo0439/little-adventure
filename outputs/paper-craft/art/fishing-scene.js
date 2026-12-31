const FishingArt=(()=>{
 const types={
  small:[['ปลาการ์ตูน','#ff8523','#ed5412'],['ปลาทอง','#ffda46','#ff7663'],['ปลาลายจุด','#42d9bb','#047d92']],
  medium:[['ทูน่า','#91dafa','#2458ab'],['ทูน่า','#a1eee2','#08637b'],['ปลาเก๋ายักษ์','#ecac51','#ad5535'],['ปลาเก๋ายักษ์','#a8cf70','#38795f']],
  large:[['มาร์ลินดำ','#659bcb','#122e5b'],['ฉลาม','#82acc4','#345872']],
  extraLarge:[['วาฬ','#659dee','#365da7']]
 }
 const path=(d,c,attr='')=>`<path fill="${c}" d="${d}" ${attr}/>`
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 function fish(size,i){
  const [name,c,f]=types[size][i],small=size==='small',round=small&&i<2,grouper=size==='medium'&&i>=2,
   marlin=size==='large'&&!i,whale=size==='extraLarge',tuna=size==='medium'&&!grouper
  const cream='#fff6d6',ink='#162e48',fin=tuna||small&&i===2?'#ffb51b':f
  const tail=round||grouper?'M133 60C177 -6 213 40 184 60C213 86 171 124 133 60':
   whale?'M131 75Q145 65 153 38Q127 36 128 9Q151 9 160 25Q175 5 196 10Q190 37 168 40Q164 75 146 85':
   'M134 60Q166 26 194 14L177 60L194 106Q163 92 134 60'
  const body=round?'M9 62C9 -1 147 -7 150 61C145 127 10 128 9 62':
   whale?'M6 64C6 -6 103 4 123 47Q142 74 157 54Q164 111 68 109Q6 108 6 64':
   grouper?'M7 65C11 7 97 0 151 53L151 76C89 116 17 117 7 65':
   'M6 63Q59 -3 151 57L151 66Q60 122 6 63'
  const dorsal=round?'M46 27Q61 -9 93 10Q117 8 122 34':grouper?'M41 31L53 10L65 16L78 6L89 17L103 11L118 24L127 19L138 51':
   marlin?'M40 43Q92 -25 136 29L118 27L140 48':'M63 35Q83 10 112 5Q102 22 118 46'
  let markings=''
  if(!round&&!grouper)markings=path(whale?'M8 77Q54 102 147 83C115 116 20 123 8 77':'M10 67Q67 80 148 64Q60 121 10 67',cream)
  if(small&&!i)markings=path('M48 19Q76 58 52 104L71 108Q99 58 68 14M102 17Q127 59 105 102L121 94Q143 61 119 24',cream)
  if(grouper||small&&i===2)markings+=(grouper?[[64,37],[85,51],[104,38],[121,60],[58,80],[105,83],[128,75]]:[[73,42],[94,46],[114,51]]).map(([x,y])=>dot(x,y,5,grouper?f:cream)).join('')
  if(tuna||size==='large')markings+=path('M6 63Q59 -3 151 57Q62 36 6 63',f)
  if(tuna)markings+=path('M114 38l10 -7 2 11 10 -5 1 10 9 -3 1 10',fin)
  if(size==='large')markings+=path('M51 55q5 6 0 14M58 55q5 6 0 14','none','stroke="#2c4b68" stroke-width="2.5"')
  return `<svg viewBox="${marlin?'-46 0 246 120':'0 0 200 120'}" aria-hidden="true">
   <g class="ftail">${path(tail,whale?c:f)}</g>
   ${whale?'':path(dorsal,fin)}${marlin?path('M26 51L-44 59L24 67',f):''}
   ${path(body,c)}${markings}
   ${path('M70 68C88 55 113 81 104 93Q82 103 70 68',whale||small&&i===2?'#269db7':fin,'class="ffin"')}
   <g class="fishEye">${dot(35,55,10,ink)}${dot(32,51,3.6,'white')}</g>
   <path class="squintEye" d="M41 47L29 55L41 63" fill="none" stroke="#13283c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
   <path class="caughtEye" d="M26 46L44 64M44 46L26 64" fill="none" stroke="#36172d" stroke-width="7" stroke-linecap="round"/>
   ${dot(40,72,6,'#ff947c')}
   <path d="M11 67q7 9 15 0" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>
  </svg>`
 }
 // Keep the map's SVG identifiers and movement independent of the fishing scene.
 function boat(){
  const ship=pirateShip.replaceAll('id="','id="fishing-').replaceAll('#shipEmblem','#fishing-shipEmblem')
  return `<svg viewBox="0 0 360 220" overflow="visible" aria-hidden="true">
   <g transform="translate(118 204) scale(.9)">${ship}</g>
   <g class="fisher">
   <g transform="translate(124 40) scale(.19)">${LittleHero.armed('fishingCaptain')}</g>
   <g class="frod">
   <path d="M195 105Q300 8 352 54" stroke="#613822" stroke-width="6" fill="none" stroke-linecap="round"/>
   <path d="M210 92Q303 11 352 54" stroke="#ffcb58" stroke-width="3" fill="none"/>
   </g></g>
  </svg>`
 }
 function reef(){
  const rand=Math.random
  let html=''
  for(let i=0;i<25;i++){
   html+=`<i class="fair" style="left:${rand()*98}%;animation-delay:-${rand()*11}s;width:${4+rand()*13}px"></i>`
   const x=i*4+rand()*3
   html+=`<i class="frock" style="left:${x}%;height:${3+rand()*8}%"></i>`
   if(rand()<.52)html+=`<svg class="fkelp" style="left:${x}%;height:${12+rand()*17}%;animation-delay:-${rand()*5}s" viewBox="0 0 80 145" preserveAspectRatio="none">
    ${path('M38 145C47 78 0 121 0 29Q43 44 38 145M43 145Q36 81 76 55Q84 102 43 145','#13997f')}
    ${path('M42 145C60 96 13 70 47 0C66 57 31 49 42 145','#85cb68')}</svg>`
  }
  return html
 }
 function longKelp(){
  return [1,4,7,13,28,46,63,79,89,94,97].map((x,i)=>
   `<svg class="flong" style="left:${x}%;height:${16+Math.random()*23}%;animation-delay:-${Math.random()*6}s" viewBox="0 0 30 180" preserveAspectRatio="none">
   ${path('M13 180C-12 120 37 95 10 51Q0 26 19 0C4 43 43 62 25 110Q11 148 22 180Z', ['#46bb83','#97d869','#19a89d'][i%3])}</svg>`).join('')
 }
 const hookTop=`<path d="M31 17V32" stroke-width="11"/><path d="M31 17V32" stroke="#e3f2ff" stroke-width="5"/>
  <circle cx="31" cy="10" r="8" fill="none" stroke-width="7"/><circle cx="31" cy="10" r="8" fill="none" stroke="#ffce48" stroke-width="4"/>`
 const mouthHook=`<svg viewBox="18 -2 26 34" aria-hidden="true" stroke="#10244c">${hookTop}</svg>`
 const hookTip=`<svg viewBox="18 -2 26 34" aria-hidden="true" fill="none" stroke-linecap="round">
  <path d="M31 32C42 44 27 54 21 42L21 37" stroke="#10244c" stroke-width="8"/>
  <path d="M31 32C42 44 27 54 21 42L21 37" stroke="#e3f2ff" stroke-width="4"/>
 </svg>`
 const basic_fishing_hook=`<svg viewBox="0 0 50 190" aria-hidden="true" stroke="#10244c" stroke-width="3">
  <circle cx="31" cy="10" r="8" fill="none" stroke-width="7"/><circle cx="31" cy="10" r="8" fill="none" stroke="#ffce48" stroke-width="4"/>
  <path d="M31 46V133" stroke="white" stroke-width="3"/>
  <g transform="translate(0 120)">${hookTop}
   <path d="M31 32V45C31 65 3 64 8 43L11 40" fill="none" stroke-width="11" stroke-linecap="round"/>
   <path d="M31 32V45C31 65 3 64 8 43L11 40" fill="none" stroke="#e3f2ff" stroke-width="5" stroke-linecap="round"/>
  </g>
  <circle cx="31" cy="32" r="16" fill="#fff"/>
  <path d="M15 32Q31 37 47 32A16 16 0 0 1 15 32Z" fill="#ff414b"/>
  <path d="M25 25v2m12-2v2m-9 1q3 4 6 0" fill="none" stroke-linecap="round"/>
 </svg>`
 return {types,fish,boat,reef,longKelp,basic_fishing_hook,mouthHook,hookTip}
})()
