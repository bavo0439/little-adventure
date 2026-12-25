// Skull Island guardian. Local origin at the feet, facing the pier.
const DockDragon=(()=>{
 const mirror=s=>s+'<g transform="scale(-1 1)">'+s+'</g>';
 function head(x,y,turn,color,delay,crown=false){
  return `<g transform="translate(${x} ${y}) rotate(${turn})">
   <g class="dragonHead" style="animation-delay:${delay}s">
   ${mirror('<path fill="#ffc24b" d="M-12-14Q-26-21-25-36Q-16-25-6-24Z"/><path fill="'+color+'" d="M-20-10L-34-14Q-33-1-21 3Z"/>')}
   <path fill="${color}" d="M-24 3Q-28-23 0-24Q28-23 24 3Q28 23 0 24Q-28 23-24 3Z"/>
   ${crown?'<path fill="#ffcf49" d="M-13-19L-18-34L-7-29L0-43L7-29L18-34L13-19Z"/><path fill="#1bc4a1" d="M0-34L4-28L0-23L-4-28Z" stroke-width="1.6"/>':''}
   <g class="petEyes">${mirror('<path fill="#ffe680" d="M-20-12L-4-6Q-6 5-15 2Q-21 0-20-12Z"/><ellipse cx="-11" cy="-4" rx="2" ry="4" fill="#39213e" stroke="none"/>')}</g>
   <path fill="#702541" d="M-18 8Q0 3 18 8Q16 25 0 25Q-16 25-18 8Z"/>
   <path fill="#ff8890" stroke="none" d="M-9 20Q0 12 9 20Q0 26-9 20"/>
   ${mirror('<path fill="#fff8da" stroke-width="1.6" d="M-16 8L-12 19L-6 8Z"/>')}
   <rect x="-20" y="0" width="40" height="12" rx="6" fill="#ffad6b"/>
   <path d="M-8 5l2 2M8 5l-2 2"/>
   </g></g>`
 }
 return `<g class="dockDragon" role="img" aria-label="มังกรสามหัวเฝ้าท่าเรือเกาะกะโหลก" stroke="#412039" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" style="--blink:4.1s">
  <ellipse cy="-3" rx="77" ry="11" fill="#243832" opacity=".32" stroke="none"/>
  ${mirror('<path fill="#833565" d="M-19-45Q-70-96-106-51Q-84-54-90-25Q-67-38-62-13Q-47-33-25-16Z"/><path fill="none" d="M-25-40Q-62-62-90-25M-25-40Q-53-45-62-13"/>')}
  ${mirror('<path fill="#cc4054" d="M-9-18Q-72-15-64-72L-43-73Q-49-44-8-51Z"/><path fill="#ffa94d" stroke="none" d="M-58-57Q-51-34-25-33Q-52-26-58-57"/>')}
  <path fill="#e7484c" d="M-17-92H17L21-54Q61-13 19-2H-19Q-61-13-21-54Z"/>
  <path fill="#ffbd5c" d="M-9-83H9L10-49Q34-7 0-4Q-34-7-10-49Z"/>
  <path fill="none" stroke="#be622e" d="M-8-53Q0-50 8-53M-13-39Q0-34 13-39M-15-24Q0-18 15-24"/>
  ${mirror('<path fill="#dc414e" d="M-23-36Q-51-30-49-6Q-31 2-15-5L-16-18Z"/><path fill="#ffefd1" d="M-46-12L-53-2L-42-3L-37-12L-39-2L-28-3L-27-12L-24-3L-16-5L-20-12" stroke-width="2"/>')}
  ${head(-55,-73,-11,'#ec5152',-1.4)}
  ${head(55,-73,11,'#ec5152',-.6)}
  ${head(0,-105,0,'#ff6245',0,true)}
 </g>`
})();
