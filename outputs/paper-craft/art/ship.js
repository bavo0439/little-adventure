// Local coordinates are anchored at the waterline. Assemble once per page.
const pirateShip = (() => {
 const emblem = `<g fill="#fff9e9">
  <g stroke="#fff9e9" stroke-width="4.5" stroke-linecap="round">
   <path d="M-23-16L23 15M-23 15L23-16M-25-14L-21-18M21 17L25 13M-25 13L-21 17M21-18L25-14"/>
  </g>
  <path d="M-11 6C-26-5-15-21 0-21S26-5 11 6V11Q11 17 0 17T-11 11Z" stroke="#302127" stroke-width="2.3"/>
  <g fill="#302127">
   <ellipse cx="-7" cy="-4" rx="4.5" ry="5.3"/><ellipse cx="7" cy="-4" rx="4.5" ry="5.3"/>
   <path d="M0 1L-2.6 5H2.6Z"/>
   <path d="M-9 8Q0 13 9 8M-4 10V15M4 10V15" fill="none" stroke="#302127" stroke-width="1.8" stroke-linecap="round"/>
  </g>
 </g>`;
 // Reuse a single vector image inside both animated cloth groups.
 const emblemUrl='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
   '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-32 -24 64 48">'+emblem+'</svg>');
 const rig = `<g stroke="#914617" stroke-width="5.5" stroke-linecap="round">
  <path d="M-12-36L-19-218M61-47L52-178M-83-64L-87-149"/>
  <path d="M-35-150L-85-86M-43-105L-86-127M57-124L108-80" stroke-width="2.3"/>
 </g>
 <g fill="#342328">
  <g transform="translate(-19 -216)"><g class="flag">
   <path d="M0 0C13-8 26 7 45-1L40 11L47 24C27 31 16 17 1 25Z"/>
   <use href="#shipEmblem" transform="translate(22 12) scale(.43)"/>
  </g></g>
  <path d="M55-176Q65-184 84-176Q73-166 55-169M-85-148Q-71-155-58-146Q-72-139-85-141"/>
 </g>
 <g fill="#ffc54c" stroke="#914617" stroke-width="2">
  <circle cx="-19" cy="-219" r="4"/><path d="M-100-130L-73-131L-77-114L-96-113Z"/>
  <path d="M-94-126L-92-117M-87-126L-86-117M-80-126L-81-117"/>
 </g>`;
 const canvas = `<g stroke="#302127" stroke-width="2.5" fill="#39272a" stroke-linejoin="round">
  <path class="aftSail" d="M-84-108L-105-78Q-77-89-51-85Z"/>
  <path class="jib" d="M56-157Q88-138 82-113L49-108Q59-132 56-157Z"/>
  <path class="foreSail" d="M47-104L84-109Q107-93 96-67L53-60Q62-82 47-104Z"/>
  <path class="topSail" d="M-50-180L12-183Q37-164 23-138Q-3-143-50-133Q-36-154-50-180Z"/>
  <path class="mainSail" d="M-50-128L23-133Q51-104 31-65Q2-70-51-55Q-33-88-50-128Z"/>
  <path fill="#533838" stroke="none" d="M-43-175L7-178Q-7-173-39-170ZM-43-123L18-128Q-3-120-40-117ZM54-100L82-105L57-95Z"/>
 </g>
 <g stroke="#a75519" stroke-width="4" stroke-linecap="round">
  <path d="M-54-180L16-184M-54-130L26-136M-53-55L32-65M45-106L86-112M52-59L97-68"/>
 </g>
 <use href="#shipEmblem" transform="translate(-5 -96) rotate(-6) scale(1.12)"/>`;
 const hull = `<g stroke="#853e15" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M68-52L122-78L79-63Z" fill="#b75c1f"/>
  <path d="M-102-61L-103-80Q-81-82-58-73L-50-56Z" fill="#e28b2b"/>
  <path d="M-96-74V-67M-85-73V-65M-74-71V-63" stroke-width="5"/>
  <path d="M-105-65L-49-58Q-8-9 36-52L95-67Q78 5 1 5Q-67 8-84-28L-99-33Z" fill="#a44d17"/>
  <path class="planking" d="M-103-62L-50-56Q-9-4 37-49L91-63Q72 0 0 1Q-60 4-82-31L-97-36Z" fill="#e58a2d" stroke="none"/>
  <path class="seams" d="M-98-41Q-65-30-36-31M37-30Q59-32 82-43M-76-24Q-7-5 71-29M-54-9Q0 3 51-14" fill="none" stroke="#b0591b"/>
  <path d="M-105-65L-49-58Q-10-4 36-52L95-67" fill="none" stroke="#ffce49" stroke-width="9"/>
  <path d="M-105-68L-48-61M38-55L94-70" stroke="#fff09b" stroke-width="3"/>
  <g fill="#492b23" stroke="#ffbb43" stroke-width="2">
   <circle cx="-86" cy="-50" r="5"/><circle cx="-70" cy="-47" r="5"/><circle cx="-54" cy="-45" r="5"/>
   <circle cx="52" cy="-44" r="5"/><circle cx="69" cy="-49" r="5"/>
  </g>
 </g>`;
 return `<g id="ship"><defs><g id="shipEmblem"><image x="-32" y="-24" width="64" height="48" href="${emblemUrl}"/></g></defs>
  <ellipse cy="3" rx="93" ry="16" fill="#02385980"/>
  <g id="direction">
   <g id="foam" fill="#defaff"><ellipse cx="-95" cy="3" rx="22" ry="5"/><ellipse cx="-126" cy="-8" rx="13" ry="4"/><circle cx="-145" cy="6" r="6"/></g>
   <g class="bob"><g transform="translate(0 -5) scale(1 .91)">${rig}${canvas}</g>${hull}<text id="buddy" x="-110" y="-80" font-size="47">🦜</text></g>
   <use href="#wave" transform="translate(-43 5) scale(1.2 .75)"/>
   <g class="bowRipple">
   <use href="#wave" transform="translate(43 5) scale(1.25 .8)"/>
   <g class="bowWash" display="none" transform="translate(65 4)">
    <g fill="#defaff">
     <path fill="#65c9de" d="M-20 1Q3-2 12-20Q11-6 31 0Q5 8-20 1Z"/>
     <path d="M-20 1Q3-2 12-20Q11-6 31 0Q15 0 10-9Q2 1-20 1Z"/>
     <path d="M15-18Q17-29 22-26Q26-22 15-18ZM22-13Q30-19 31-15Q31-12 22-13Z"/>
    </g>
   </g>
   </g>
  </g>
 </g>`;
})();
