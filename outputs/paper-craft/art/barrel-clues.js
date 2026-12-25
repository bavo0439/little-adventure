function barrelClueArt(id){
 const face='<g fill="#55334a" stroke="none"><ellipse cx="-9" rx="2.5" ry="3.7"/><ellipse cx="9" rx="2.5" ry="3.7"/><g fill="white"><circle cx="-9.6" cy="-1.4" r=".9"/><circle cx="8.4" cy="-1.4" r=".9"/></g><g fill="#ff9181"><ellipse cx="-13" cy="5" rx="3.5" ry="2"/><ellipse cx="13" cy="5" rx="3.5" ry="2"/></g><path d="M-4 4Q0 10 4 4" fill="none" stroke="#55334a" stroke-width="2"/></g>'
 const sparkle='<path d="M0 -6Q1 -1 5 0Q1 1 0 6Q-1 1 -5 0Q-1 -1 0 -6" stroke="none" fill="#ed9c32"/>'
 let body
 if(id==='sunrise'||id==='sunset'){
   const morning=id==='sunrise'
   const sky=morning?'#a3e7fa':'#a993dc'
   const sun=morning?'#ffdf58':'#ff8953'
   body='<circle cx="50" cy="50" r="46" fill="'+sky+'" stroke="none"/>'+
     '<path d="M15 59A35 35 0 0 1 85 59" fill="'+sun+'"/>'+
     '<path d="M9 59H91L85 70H15Z" stroke="none" fill="#51bed2"/>'+
     '<path d="M9 59H91M21 70H79M32 80H68" stroke="#166c93" stroke-width="4"/>'+
     '<g transform="translate(50 41) scale(1.16)">'+face+'</g>'+
     (morning?'<path d="M50 10V17M31 16L35 22M69 16L65 22" stroke="#f49723" stroke-width="4"/>':'<path d="M54 7Q44 17 59 17A9 9 0 1 1 54 7" fill="#fff4b2" stroke="none"/>')+
     (morning?'':'<g transform="translate(21 23)">'+sparkle+'</g><g transform="translate(81 30)">'+sparkle+'</g>')
 }else if(id==='sun'){
   body=Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+' 50 50)" d="M44 17Q50 -6 56 17Z" fill="#ff9940"/>').join('')+
   '<circle cx="50" cy="50" r="29" fill="#ffcb47"/><circle cx="48" cy="47" r="25" fill="#ffe475" stroke="none"/><path d="M31 40Q34 33 41 31" stroke="#fff9c8" stroke-width="4"/><g transform="translate(50 49) scale(1.3)">'+face+'</g>'
 }else if(id==='moon'){
   body='<path d="M63 10C11 0 -7 72 42 88Q74 98 92 62Q93 57 88 59C54 71 36 30 64 15Q68 11 63 10Z" fill="#ffe48c" stroke="#8961a1"/><path d="M14 48Q17 88 58 86Q30 86 14 48" fill="#ffbe69" stroke="none"/><g transform="translate(35 55)">'+face+'</g><g transform="translate(75 31) scale(1.6)">'+sparkle+'</g><g transform="translate(60 42)">'+sparkle+'</g>'
 }else{
   const north=id==='north'
   body='<g transform="translate(0 '+(north?12:-12)+')"><path d="M44 18Q50 5 56 18L65 35L84 38Q98 40 87 51L73 64L76 82Q78 95 66 88L50 80L34 88Q22 95 24 82L27 64L13 51Q2 40 16 38L35 35Z" transform="translate(6 3) scale(.88)" fill="#ffda54"/><path d="M43 32L49 21" stroke="#fff5bf" stroke-width="4"/><g transform="translate(50 51) scale(1.13)">'+face+'</g></g>'+
   '<path d="M38 14L50 5L62 14" transform="rotate('+(north?0:180)+' 50 50)" fill="none" stroke="#126892" stroke-width="6"/>'
 }
 return '<svg viewBox="0 0 100 100" aria-hidden="true" stroke="#b86822" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5">'+body+'</svg>'
}
