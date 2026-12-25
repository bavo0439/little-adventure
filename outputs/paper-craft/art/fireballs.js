const FireArt=(()=>{
 const ball=`<svg viewBox="0 0 150 110" aria-hidden="true">
 <g class="flameTail" stroke-linejoin="round">
 <path fill="#ed4314" stroke="#b82a19" stroke-width="3" d="M26 18Q46 3 80 14L128 9L103 29Q124 38 147 27Q136 45 115 53L146 66L103 72L130 93Q109 84 76 99Q42 110 25 91Z"/>
 <path fill="#ff9820" d="M41 25L104 19L88 37L133 36L99 52L126 61L83 71L107 86L55 97Z"/>
 <path fill="#fff286" d="M47 26L98 29L76 44L112 48L78 62L102 76L56 84Z"/>
 </g>
 <circle cx="53" cy="55" r="48" fill="#ff8020" stroke="#bb351d" stroke-width="4"/>
 <circle cx="53" cy="55" r="41" fill="#ffd746" stroke="#fff297" stroke-width="4"/>
 <path d="M24 38Q30 27 44 24" stroke="#fffad2" fill="none" stroke-linecap="round" stroke-width="6"/>
 </svg>`;
 function row(q){
  const terms=q.tokens.at(-1)==='?'?q.tokens.slice(0,-2):q.tokens
  return terms.map((n,i)=>i%2?'<span class="fireSign">'+n+'</span>':
   '<span class="orb">'+ball+'<b>'+n+'</b></span>').join('')
 }
 const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 22C9 19 1 14 1 8A6 6 0 0 1 12 5A6 6 0 0 1 23 8C23 14 15 19 12 22Z"/></svg>';
 return {row,heart}
})();
