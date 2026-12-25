const DragonArt=(()=>{
 const glints=[[28,48,1],[95,20,.8],[135,78,1.2],[28,135,.7],[123,155,.8],[64,83,.6]].map(([x,y,s],i)=>
  `<g transform="translate(${x} ${y}) scale(${s})"><path class="bladeGleam" style="animation-delay:-${i*.29}s" fill="#ffffed" stroke="#ffce47" stroke-width="1" d="M0-16Q2-2 12 0Q2 2 0 16Q-2 2-12 0Q-2-2 0-16"/></g>`).join('');
 const blade=`<g stroke-linejoin="round" stroke="#352356" stroke-width="3">
 <path fill="#bdfaff" d="M80 5L97 39L93 120L80 141L67 120L63 39Z"/>
 <path fill="#4593e6" stroke="none" d="M80 12L95 39L91 117L80 132Z"/>
 <path fill="white" stroke="none" d="M80 12L70 41L70 112L65 40Z"/>
 <path fill="#4052ae" stroke="none" d="M80 41L86 55L80 102L74 55Z"/>
 <path fill="#a8ffff" stroke="none" d="M80 50L82 56L80 79L78 56Z"/>
 <rect x="70" y="133" width="20" height="58" rx="7" fill="#523775"/>
 <path stroke="#eea438" stroke-width="4" d="M71 146L89 154M71 157L89 165M71 168L89 176"/>
 <path fill="#ffb51b" d="M80 136L48 131L22 105L47 113L35 93L80 118L125 93L113 113L138 105L112 131Z"/>
 <path fill="#fff49a" stroke="none" d="M66 122L42 101L72 117ZM94 122L118 101L88 117ZM31 111L58 123L48 123ZM129 111L102 123L112 123Z"/>
 <path fill="#ffcd46" d="M80 101L101 124L80 150L59 124ZM66 182H94L90 196L80 204L70 196Z"/>
 <path fill="#02d6cb" d="M80 111L92 124L80 139L68 124ZM80 184L86 190L80 197L74 190Z"/>
 <path fill="#caffff" stroke="none" d="M80 114V125H71Z"/>
</g>`;
 const sword=`<svg class="swordArt" viewBox="0 0 160 212" role="img" aria-label="ดาบปราบมังกรประดับอัญมณี">
 <g class="bladeFloat"><g transform="rotate(16 80 108)" stroke-linejoin="round" stroke="#352356" stroke-width="3">
 ${blade} </g></g>${glints}</svg>`;
 const fire=`<g transform="translate(0 -79)"><g class="dragonFlame">
 <path fill="#ff551c" stroke="#b92617" stroke-width="3" d="M0 0Q20 29 40 32L29 43Q70 49 93 90L62 81L70 108L22 99L0 123L-23 98L-75 110L-60 86L-95 93Q-73 56-31 43L-43 29Q-16 27 0 0"/>
 <path fill="#ffbf19" d="M0 12Q8 52 58 75L28 70L39 91L14 85L0 108L-22 83L-48 90L-32 71L-63 77Q-17 51 0 12"/>
 <path fill="#fff59b" d="M0 39L23 74L9 69L0 93L-17 71L-27 75Z"/></g></g>`;
 const guardian=burn=>`<svg class="dragonPortrait" role="img" aria-label="มังกรสามหัว" viewBox="-120 -161 240 ${burn?215:180}">${DockDragon}${burn?fire:''}</svg>`;
 return {sword,guardian,blade};
})();
