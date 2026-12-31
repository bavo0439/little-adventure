// Paper-craft pirate dressing mirror frame with glass reflection and swappable hero layers.
// Consumes LittleHero.layered() so the mirror preview matches the in-game character 1:1.
const PirateMirror=(()=>{
 let uid=0;
 // Glass opening dimensions in the 360x500 mirror viewBox.
 const VIEW_W=360,VIEW_H=500;
 const GLASS={x:44,y:58,w:272,h:386,rx:118};
 // Character placement inside the glass opening (fits Legend feather y=14 through boots y=1738 cleanly).
 const HERO_SCALE=0.208;
 const HERO_X=180-512*HERO_SCALE;
 const HERO_Y=72;
 const FLOOR_Y=433;

 function glassPath(){
   const {x,y,w,h}=GLASS;
   const cx=x+w/2;
   return 'M'+x+' '+(y+108)
     +'Q'+x+' '+y+' '+cx+' '+y
     +'Q'+(x+w)+' '+y+' '+(x+w)+' '+(y+108)
     +'V'+(y+h-26)
     +'Q'+(x+w)+' '+(y+h)+' '+(x+w-26)+' '+(y+h)
     +'H'+(x+26)
     +'Q'+x+' '+(y+h)+' '+x+' '+(y+h-26)+'Z';
 }

 function frameBack(prefix){
   const gPath=glassPath();
   return `<defs>
     <linearGradient id="${prefix}wood" x1="0" y1="0" x2="1" y2="1">
       <stop offset="0%" stop-color="#c9894b"/>
       <stop offset="48%" stop-color="#a86a31"/>
       <stop offset="100%" stop-color="#7d4a1e"/>
     </linearGradient>
     <linearGradient id="${prefix}woodInner" x1="0" y1="0" x2="0" y2="1">
       <stop offset="0%" stop-color="#6b3d17"/>
       <stop offset="100%" stop-color="#48280e"/>
     </linearGradient>
     <linearGradient id="${prefix}brass" x1="0" y1="0" x2="1" y2="1">
       <stop offset="0%" stop-color="#f2cf78"/>
       <stop offset="55%" stop-color="#d49b35"/>
       <stop offset="100%" stop-color="#9c6a16"/>
     </linearGradient>
     <linearGradient id="${prefix}glass" x1="0" y1="0" x2="0.8" y2="1">
       <stop offset="0%" stop-color="#dfeff0"/>
       <stop offset="40%" stop-color="#bed6dc"/>
       <stop offset="78%" stop-color="#9ebbc6"/>
       <stop offset="100%" stop-color="#87a6b4"/>
     </linearGradient>
     <linearGradient id="${prefix}reflFade" x1="0" y1="0" x2="0" y2="1">
       <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>
       <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
     </linearGradient>
     <clipPath id="${prefix}glassClip"><path d="${gPath}"/></clipPath>
     <mask id="${prefix}reflMask">
       <rect x="${GLASS.x}" y="${FLOOR_Y-4}" width="${GLASS.w}" height="64" fill="url(#${prefix}reflFade)"/>
     </mask>
     <filter id="${prefix}paperShadow" x="-8%" y="-6%" width="116%" height="114%">
       <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#2b1909" flood-opacity="0.32"/>
     </filter>
   </defs>
   <!-- Soft paper-craft wall shadow -->
   <g filter="url(#${prefix}paperShadow)">
     <!-- Outer carved wooden frame -->
     <path d="M22 158Q22 30 180 30Q338 30 338 158V446Q338 468 316 468H44Q22 468 22 446Z"
       fill="url(#${prefix}wood)" stroke="#533115" stroke-width="4" stroke-linejoin="round"/>
     <!-- Bottom wooden shelf/plinth -->
     <rect x="14" y="452" width="332" height="24" rx="10" fill="url(#${prefix}wood)" stroke="#533115" stroke-width="3.5"/>
     <rect x="26" y="457" width="308" height="5" rx="2.5" fill="#e0a96e" opacity="0.45"/>
   </g>
   <!-- Subtle wood grain lines -->
   <g fill="none" stroke="#6b3d17" stroke-width="1.5" stroke-linecap="round" opacity="0.32">
     <path d="M32 180Q35 280 32 390"/>
     <path d="M328 190Q324 300 328 410"/>
     <path d="M84 44Q180 38 276 44"/>
   </g>
   <!-- Inner bevel lip -->
   <path d="M36 164Q36 48 180 48Q324 48 324 164V426Q324 452 298 452H62Q36 452 36 426Z"
     fill="url(#${prefix}woodInner)" stroke="#3b200a" stroke-width="2.5"/>
   <!-- Brass inner trim -->
   <path d="${gPath}" fill="url(#${prefix}glass)" stroke="url(#${prefix}brass)" stroke-width="3.5"/>
   <!-- Soft inner deck/floor plane -->
   <g clip-path="url(#${prefix}glassClip)">
     <ellipse cx="180" cy="${FLOOR_Y+14}" rx="152" ry="38" fill="#6f8e9b" opacity="0.42"/>
     <rect x="${GLASS.x}" y="${FLOOR_Y}" width="${GLASS.w}" height="30" fill="#5e7c89" opacity="0.22"/>
     <!-- Ambient arch highlight -->
     <ellipse cx="145" cy="150" rx="88" ry="62" fill="#f7fcfc" opacity="0.32"/>
   </g>`;
 }

 function frameFront(prefix){
   const gPath=glassPath();
   return `<!-- Diagonal paper-craft mirror sheen -->
   <g clip-path="url(#${prefix}glassClip)" pointer-events="none">
     <path d="M72 48L128 48L36 226L36 150Z" fill="#ffffff" opacity="0.24"/>
     <path d="M148 48L168 48L36 298L36 266Z" fill="#ffffff" opacity="0.16"/>
     <path d="M324 276L238 444L276 444L324 348Z" fill="#ffffff" opacity="0.1"/>
     <path d="${gPath}" fill="none" stroke="#2c4957" stroke-width="8" opacity="0.18"/>
   </g>
   <!-- Brass crown crest at top center -->
   <g transform="translate(180 30)">
     <path d="M-38 12Q-26 -16 0 -22Q26 -16 38 12Q18 4 0 10Q-18 4 -38 12Z"
       fill="url(#${prefix}brass)" stroke="#5b3a08" stroke-width="2.5" stroke-linejoin="round"/>
     <circle cx="0" cy="-4" r="9.5" fill="#fff3d4" stroke="#5b3a08" stroke-width="2"/>
     <circle cx="-3.3" cy="-5.2" r="1.8" fill="#5b3a08"/>
     <circle cx="3.3" cy="-5.2" r="1.8" fill="#5b3a08"/>
     <path d="M-3.5 -0.8Q0 1.8 3.5 -0.8" fill="none" stroke="#5b3a08" stroke-width="1.6" stroke-linecap="round"/>
   </g>
   <!-- Brass rivets & corner straps -->
   <g fill="url(#${prefix}brass)" stroke="#5b3a08" stroke-width="1.8">
     <circle cx="62" cy="86" r="4.5"/>
     <circle cx="298" cy="86" r="4.5"/>
     <circle cx="32" cy="282" r="4.2"/>
     <circle cx="328" cy="282" r="4.2"/>
     <path d="M22 414H40V444Q40 452 48 452H68V468H44Q22 468 22 446Z"/>
     <path d="M338 414H320V444Q320 452 312 452H292V468H316Q338 468 338 446Z"/>
     <circle cx="36" cy="436" r="3"/>
     <circle cx="324" cy="436" r="3"/>
   </g>
   <!-- Nautical rope wrap accents on frame sides -->
   <g fill="#d8b57d" stroke="#6f4a1f" stroke-width="1.6">
     <rect x="18" y="196" width="22" height="10" rx="5"/>
     <rect x="18" y="207" width="22" height="10" rx="5"/>
     <rect x="320" y="196" width="22" height="10" rx="5"/>
     <rect x="320" y="207" width="22" height="10" rx="5"/>
   </g>`;
 }

 function heroContent(look,prefix,opts={}){
   const basePath=opts.basePath||'art/pirate-shop/';
   const headScale=typeof opts.headScale==='number'?opts.headScale:1;
   const showRefl=opts.reflection!==false;
   const hero=LittleHero.layered(look,{prefix:prefix+'h_',basePath,headScale});
   const refl=showRefl
     ?`<g mask="url(#${prefix}reflMask)" opacity="0.45">
         <g transform="translate(${HERO_X} ${FLOOR_Y+1738*HERO_SCALE*0.42}) scale(${HERO_SCALE} ${-HERO_SCALE*0.42})">${LittleHero.layered(look,{prefix:prefix+'r_',basePath,headScale})}</g>
       </g>`:'';
   return `<g class="mirrorHeroSlot" clip-path="url(#${prefix}glassClip)">
     <ellipse cx="180" cy="${FLOOR_Y}" rx="68" ry="11" fill="#2c3e47" opacity="0.28"/>
     ${refl}
     <g transform="translate(${HERO_X} ${HERO_Y}) scale(${HERO_SCALE})">${hero}</g>
   </g>`;
 }

 function frameOnly(opts={}){
   const prefix=opts.prefix||('pm'+(++uid)+'_');
   const ariaLabel=opts.ariaLabel||'กระจกลองชุดโจรสลัด';
   return `<svg class="pirateMirrorSvg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" role="img" aria-label="${ariaLabel}" data-mirror-prefix="${prefix}">
     ${frameBack(prefix)}
     <g class="mirrorHeroHost"></g>
     ${frameFront(prefix)}
   </svg>`;
 }

 function svg(look,opts={}){
   const prefix=opts.prefix||('pm'+(++uid)+'_');
   const ariaLabel=opts.ariaLabel||'กระจกลองชุดโจรสลัด';
   const norm=LittleHero.normalizeLook(look);
   return `<svg class="pirateMirrorSvg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" role="img" aria-label="${ariaLabel}" data-mirror-prefix="${prefix}" data-outfit="${norm.outfit}" data-hat="${norm.hat}">
     ${frameBack(prefix)}
     <g class="mirrorHeroHost">${heroContent(norm,prefix,opts)}</g>
     ${frameFront(prefix)}
   </svg>`;
 }

 function update(target,look,opts={}){
   if(!target) return false;
   const el=target.matches&&target.matches('svg.pirateMirrorSvg')?target:target.querySelector('svg.pirateMirrorSvg');
   if(!el) return false;
   const host=el.querySelector('.mirrorHeroHost');
   if(!host) return false;
   const prefix=el.getAttribute('data-mirror-prefix')||('pm'+(++uid)+'_');
   const norm=LittleHero.normalizeLook(look);
   el.setAttribute('data-outfit',norm.outfit);
   el.setAttribute('data-hat',norm.hat);
   el.setAttribute('data-weapon',norm.weapon);
   el.setAttribute('data-boots',norm.boots);
   host.innerHTML=heroContent(norm,prefix,opts);
   return true;
 }

 return {VIEW_W,VIEW_H,GLASS,svg,frameOnly,update};
})();
