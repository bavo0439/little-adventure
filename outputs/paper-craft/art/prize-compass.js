const PrizeCompass=(()=>{
 const rim='<circle cy="5" r="77" fill="#df7610" stroke="#824110" stroke-width="4"/><circle r="77" fill="#ffcc25" stroke="#924515" stroke-width="4"/><circle r="71" fill="none" stroke="#fff8a6" stroke-width="4"/><circle r="62" fill="#fff4cb" stroke="#c27518" stroke-width="4"/>'
 const needle='<path d="M0 51L-13 0H13Z" fill="#3cb4ce" stroke="#104961" stroke-width="3"/><path d="M0 -51L13 0H-13Z" fill="#f55542" stroke="#982e25" stroke-width="3"/><path d="M0 -45V-5H-8Z" fill="#ffb19a"/><circle r="8" fill="#ffc944" stroke="#843b1b" stroke-width="3"/>'
 const ticks=Array.from({length:24},(_,i)=>'<path transform="rotate('+i*15+')" d="M0 -59V-'+(i%3?54:48)+'" stroke="#be792b" stroke-width="3"/>').join('')
 const badge='<svg viewBox="-80 -80 160 165">'+rim+'<g transform="rotate(32) scale(1.12)">'+needle+'</g></svg>'
 const reward='<svg class="rewardCoin" viewBox="-110 -112 220 220" role="img" aria-label="เข็มทิศทองคำ"><ellipse cy="96" rx="51" ry="6" fill="#d99131" opacity=".24"/><g class="coinFloat" stroke-linejoin="round"><circle cy="-86" r="13" stroke="#9d4c13" stroke-width="10" fill="none"/><circle cy="-86" r="13" stroke="#ffc932" stroke-width="5" fill="none"/>'+rim+ticks+'<g class="prizeNeedle">'+needle+'</g></g>'+
 [[-75,-52],[74,41],[62,-72],[-63,65]].map(([x,y],i)=>'<g transform="translate('+x+' '+y+')"><path class="coinGlint" style="animation-delay:-'+i*.4+'s" fill="#fff" stroke="#ffc440" stroke-width="2" d="M0 -17Q2 -2 13 0Q2 2 0 17Q-2 2 -13 0Q-2 -2 0 -17"/></g>').join('')+'</svg>'
 function hint(key,index){
   const positions=[[0,-112],[112,0],[0,112],[-112,0]]
   const [x,y]=positions[index]
   const labels=['เหนือ','ตะวันออก','ใต้','ตะวันตก']
   const text=labels.map((label,i)=>{
     const [a,b]=positions[i]
     return '<text x="'+a*.34+'" y="'+(b*.43+5)+'" text-anchor="middle" font-size="13" font-weight="bold" fill="#153f55">'+label+'</text>'
   }).join('')
   const icon=barrelClueArt(key).replace('<svg ','<svg x="'+(x-30)+'" y="'+(y-30)+'" width="60" height="60" ')
   return '<svg viewBox="-148 -148 296 296" style="width:100%;height:auto;display:block">'+rim+'<g transform="scale(.64)">'+needle+'</g>'+text+'<circle cx="'+x+'" cy="'+y+'" r="33" fill="#fff6d9" stroke="#ffcd32" stroke-width="3"/>'+icon+'</svg>'
 }
 return {badge,reward,hint}
})()
