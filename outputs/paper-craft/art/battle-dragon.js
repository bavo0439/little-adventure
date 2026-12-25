const DragonPaint=`<defs>
 <linearGradient id="bossRed" x2="0" y2="1"><stop stop-color="#ff7345"/><stop offset=".54" stop-color="#e74041"/><stop offset="1" stop-color="#ad2441"/></linearGradient>
 <linearGradient id="bossWing" x2="0" y2="1"><stop stop-color="#4b224d"/><stop offset="1" stop-color="#b54561"/></linearGradient>
 </defs>`;
const BattleDragon=(()=>{
 const head=(x,y,turn,scale,crowned,delay)=>`
 <g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})">
 <g class="watchHead" style="--lag:${delay}s">
 <path fill="#e39b31" d="M-44-29Q-25-38-18-79Q-47-60-59-46Z"/>
 <path fill="#a72c44" d="M30-40L84-52L61-19L94-12L61 9L78 27L33 35Z"/>
 <path fill="url(#bossRed)" d="M-52-12C-49-66 9-71 43-39Q67-18 51 17Q34 44-2 40L-62 35L-69 4Z"/>
 <path fill="#ff9570" stroke="none" d="M-44-26Q-18-67 28-42Q-6-51-44-26"/>
 <path fill="#f7b442" d="M15-37Q58-52 67-84Q75-37 31-17Z"/>
 <path fill="#fff1a3" stroke="none" d="M25-37Q54-47 64-72Q55-44 25-37"/>
 ${crowned?`<g transform="rotate(-8)"><path fill="#ffc731" d="M-45-49L-55-86L-28-71L-12-106L5-72L31-92L20-51Z"/>
 <path d="M-39-58L17-59" stroke="#fff494"/><path fill="#29e1ca" d="M-12-85L-3-73L-12-62L-21-73Z"/></g>`:''}
 <path fill="#ffa04f" d="M-76 17Q-99 69-40 60Q5 56 16 18Z"/>
 <path fill="#621d36" d="M-79 12L15 10Q-7 43-60 47Q-83 47-79 12Z"/>
 <path fill="#ff7390" stroke="none" d="M-68 43Q-55 26-30 37Q-56 49-68 43"/>
 <path fill="#fff7da" stroke-width="3" d="M-76 15L-65 37L-56 13M-50 16L-42 28L-36 14M-29 12L-20 26L-12 10"/>
 <path fill="#ff955c" d="M-84 22Q-109-4-80-18Q-60-26-38-5Q-19 7 7 3Q-18 22-84 22Z"/>
 <path fill="#662238" stroke="none" d="M-81-7Q-70-12-69 1Q-77 4-81-7"/>
 <path d="M-84 5L-81 8M-71 9L-68 10" stroke="#ffdf7b"/>
 <g class="bossEye">
 <path fill="#fff5ad" d="M-39-23Q-15-20 14-38Q6 2-22-3Q-36-5-39-23Z"/>
 <ellipse cx="-23" cy="-14" rx="6" ry="9" fill="#321931" stroke="none"/>
 <circle cx="-25" cy="-17" r="2.6" fill="#fff" stroke="none"/></g>
 <path d="M-41-26Q-16-20 17-41" fill="none" stroke-width="7"/>
 <path d="M21-6L35-13M26 4L38-1" stroke="#ae273c" stroke-width="4"/>
 </g></g>`;
 const paw=`<path fill="url(#bossRed)" d="M-34-43Q-73-34-57-3Q-23 12 29-1Q56-37 24-74"/>
 <path fill="#fff2bc" stroke-width="4" d="M-43-27Q-67-24-73 1L-42-3ZM-15-24Q-41-21-44 5L-12 1ZM12-23Q-9-23-14 4L18-1Z"/>`;
 return `<svg viewBox="0 0 510 470" role="img" aria-label="มังกรสามหัวหันมองกัปตัน" xmlns="http://www.w3.org/2000/svg">
 ${DragonPaint}
 <g class="standingDragon" fill="url(#bossRed)" stroke="#451e35" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
 <path d="M303 338Q427 403 477 307Q483 452 296 413Z"/>
 <path fill="#ffbb38" d="M451 329L480 283L495 338L476 324Z"/>
 <g class="bossWing"><path d="M297 317Q283 114 435 64L421 106Q493 143 495 255L456 220Q419 190 394 229Q362 222 353 322Z"/>
 <path fill="url(#bossWing)" d="M328 300Q312 168 407 120Q464 146 483 235Q413 169 389 223Q353 216 344 300Z"/>
 <path fill="none" d="M407 120Q379 161 389 223M407 120Q431 152 439 204"/></g>
 <path fill="#b5263d" d="M251 286Q352 261 345 124L296 123Q312 204 228 227Z"/>
 ${head(308,126,-12,.87,false,-1.6)}
 <path d="M131 123C290 121 242 251 336 275C414 295 405 447 251 439C123 436 154 339 191 292Q227 234 128 186Z"/>
 <path fill="#ffba55" d="M142 172Q265 214 221 306Q183 396 284 431Q133 447 185 306Q224 236 125 183Z"/>
 <path fill="none" stroke="#c36a34" d="M198 265L227 271M202 241L225 242M192 368L212 360M201 397L228 392"/>
 ${head(142,126,-10,1.04,true,-.5)}
 <path d="M258 325Q186 383 78 285L112 247Q176 295 247 271"/>
 <path fill="#ffb344" stroke="none" d="M111 302Q158 339 222 335Q148 353 111 302"/>
 ${head(93,260,4,.83,false,-2.6)}
 <path d="M317 289Q405 279 373 400L298 393Q258 372 285 328"/>
 <path d="M306 308l13 8 9-14M341 329l9 5 6-11M249 234l13 8 5-13M269 260l9 6 7-11" fill="none" stroke="#a72841"/>
 <g transform="translate(183 426)">${paw}</g><g transform="translate(330 442)">${paw}</g>
 </g>${FallenDragon}</svg>`
})();
