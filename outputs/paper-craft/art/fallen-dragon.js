// All three chins rest along the beach. The folded wing hides the blade tip.
const FallenDragon=(()=>{
 const asleep=(x,y,k,crown=false)=>`
 <g class="restingHead" transform="translate(${x} ${y}) scale(${k})">
  <path fill="#952443" d="M21-34L70-43L53-19L78-14L45 9L62 16L11 24Z"/>
  <path fill="#ffb938" d="M-39-25Q-21-38-20-65L-54-34Z"/>
  <path d="M-52-5Q-51-49-3-49Q44-52 52-15Q64 27 17 34L-49 34Z"/>
  <path fill="#ff9164" stroke="none" d="M-44-22Q-18-55 21-38Q-19-41-44-22"/>
  <path fill="#fbb535" d="M8-29Q51-37 69-63Q66-19 28-11Z"/>
  <path fill="#fff0aa" stroke="none" d="M19-28Q48-35 60-46Q48-27 19-28"/>
  ${crown?'<g transform="rotate(-9)"><path fill="#ffc731" d="M-42-42L-56-79L-26-65L-11-96L5-66L29-84L21-43Z"/><path stroke="#fff29c" d="M-37-50L15-52"/><path fill="#29e1ca" d="M-11-76L-3-65L-11-54L-19-65Z"/></g>':''}
  <path class="defeatedEye" d="M-34-26L-13-6M-13-26L-34-6" fill="none" stroke="#36172d" stroke-width="8"/>
  <path fill="#ffbf63" d="M-78 17Q-83 35-62 36H-20Q3 36 8 15Z"/>
  <path fill="#ff955c" d="M-78 24Q-104 1-76-6Q-60-12-41 5Q-18 17 9 12Q-5 27-78 24Z"/>
  <path fill="#fff5d4" d="M-61 25L-54 35L-46 25" stroke-width="3"/>
  <path fill="#662238" stroke="none" d="M-75 2Q-66-2-63 9Q-74 12-75 2"/>
  <path stroke="#ac2c37" d="M19 1L30-5M23 10L34 5"/>
 </g>`;
 return `<g class="fallenDragon" fill="url(#bossRed)" stroke="#451e35" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
 <ellipse cx="89" cy="422" rx="85" ry="9" fill="#643329" stroke="none" opacity=".25"/>
 <path d="M356 382Q462 396 476 330Q504 412 391 428L307 419Z"/>
 <path fill="#ffb739" d="M454 359L476 312L496 357L476 345Z"/>
 <path fill="#ae2941" d="M159 353Q201 348 260 308L237 403L117 404Z"/>
 <path fill="#feae47" d="M218 329L212 298L245 308L267 275L287 313L334 277L341 312L396 303L382 339Z"/>
 <path d="M120 392C174 362 202 277 318 292Q427 303 434 385Q448 431 345 433L109 429Z"/>
 <path fill="#ffb850" d="M125 406Q260 363 383 425Q269 445 122 431Z"/>
 <path fill="#ff8760" stroke="none" d="M201 331Q243 288 315 296Q248 304 201 331Z"/>
 ${asleep(60,398,.65)}
 <path d="M326 387Q404 352 425 412L432 435H321Q297 417 326 387Z"/>
 <path fill="#fff0ce" d="M337 417Q318 415 311 437L333 436L350 419L345 437L369 436L375 420L382 438L403 436L390 418" stroke-width="3"/>
 <g transform="translate(295 331) rotate(-161) scale(1.28)"><g class="victoryBlade"><g transform="translate(-80 -44)">${DragonArt.blade}</g></g></g>
 <path fill="#a92d4e" d="M217 375Q246 313 309 325Q370 331 421 401Q377 378 343 392Q317 372 274 399Z"/>
 <path fill="url(#bossWing)" d="M242 376Q286 292 391 385Q362 376 342 390Q313 374 275 397Z"/>
 <path d="M289 340Q324 356 342 390" fill="none"/>
 <path d="M184 403Q263 375 312 429L295 442H177Z"/>
 ${asleep(251,429,.72)}
 ${asleep(142,420,.99,true)}
 </g>`
})();

