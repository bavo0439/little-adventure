// Keep SVG in the same document for local use, masks and interactive islands.
const artwork = {
  sea: `<svg id="sea" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 760" aria-label="ทะเลโจรสลัด">
<defs>


<radialGradient id="shine"><stop stop-color="#fffde1"/><stop offset=".42" stop-color="#ffe15c" stop-opacity=".8"/><stop offset="1" stop-color="#ffb51b" stop-opacity="0"/></radialGradient>
<path id="spark" d="M0-19Q2-2 14 0Q2 2 0 19Q-2 2-14 0Q-2-2 0-19" fill="#fffbd4" stroke="#ffcd31" stroke-width="1.5"/>
<g id="wave"><path fill="#65c9de" d="M-46 0Q-19 6 0-10Q17 5 46 0Q23 14 0 1Q-22 14-46 0"/><path fill="#b8eced" d="M-46 0Q-19 6 0-10Q17 5 46 0Q20 9 0-6Q-20 9-46 0"/></g>
<path id="shore" d="M-230-12Q-213-48-175-45Q-160-51-176-68C-219-106-127-142-75-136Q-39-129-18-148C34-185 175-142 157-90Q150-65 191-54C268-34 266 18 228 29Q189 39 196 61C219 125 125 130 77 121C46 115 42 158-23 153Q-103 148-106 107Q-108 86-156 92C-234 103-284 37-230-12Z"/>
<g id="leaf"><path fill="#96c934" d="M0 0Q40-65 97-6L68-10L63-19L62-10Q27-17 0 0"/><path fill="#418639" d="M0 0Q51-38 97-6L75-7L71-15L70-7L54-9L48-16L47-8Z"/></g>
<g id="palm">
<path d="M-14 0Q14-72-9-134L3-135Q27-64 13 0Z" fill="#955027"/>
<path d="M-14 0Q14-72-9-134L-2-134Q18-71 2 0" fill="#d89041"/>
<path d="M-5-27L15-24M0-55L16-53M0-85L14-84" stroke="#733c20" stroke-width="4"/>
<g transform="translate(0 -126)" class="cut"><use href="#leaf" transform="rotate(-38) scale(.8)"/><use href="#leaf" transform="scale(-.88 .9) rotate(-31)"/><use href="#leaf" transform="scale(-1 1) rotate(14)"/><use href="#leaf" transform="rotate(13)"/><use href="#leaf" transform="rotate(63) scale(.68)"/><use href="#leaf" transform="scale(-.67 .7) rotate(65)"/>
<circle cy="6" r="10" fill="#81411e"/><circle cx="13" cy="4" r="8" fill="#bd6c29"/></g></g>
<g id="bush"><path d="M-56 0Q-77-49-38-38Q-42-67-13-56Q0-100 24-56Q66-66 49-31Q88-30 60 0Z" fill="#368044"/><path d="M-62 0Q-85-37-28-17Q-20-60 5-30Q36-68 35-20Q66-38 58 0Z" fill="#85b534"/><path fill="#bad335" d="M-40 0Q-25-17 0-9Q23-27 40 0Z"/></g>
<g id="flower" fill="#f3543b"><circle cy="-10" r="9"/><circle cx="10" cy="-2" r="9"/><circle cx="6" cy="10" r="9"/><circle cx="-7" cy="9" r="9"/><circle cx="-11" cy="-3" r="9"/><circle r="6" fill="#ffdb44"/></g>
<g id="rock"><path fill="#745d56" d="M-43 0L-32-36L-10-55L20-48L43 0Z"/><path fill="#b39b84" d="M-43 0L-32-36L-10-55L10-26L3 0Z"/><path fill="#e2c9a1" d="M-32-36L-10-55L20-48L10-26Z"/></g>
<g id="skull" fill="#fff6dc"><path d="M-11 12L11 2M-11 2L11 12" stroke="#fff6dc" stroke-width="3.5" stroke-linecap="round"/><ellipse cy="-5" rx="12" ry="10"/><rect x="-6" y="0" width="12" height="7" rx="2"/><g fill="#222339"><circle cx="-5" cy="-5" r="3"/><circle cx="5" cy="-5" r="3"/></g></g>
<g id="islandCoast">
<use href="#shore" fill="#24b5ba" transform="scale(1.14 1.17)"/><use href="#shore" fill="#73dcd2" transform="scale(1.07 1.09)"/>
<use href="#shore" fill="#715945" y="9"/><use href="#shore" fill="#8bb639" stroke="#577330" stroke-width="3"/>
<use href="#shore" fill="#9dc83f" transform="translate(15 -46) scale(.81 .64)"/>
</g>
<g id="islandTrees">
<g class="cut">
<use href="#bush" transform="translate(-71 -63) scale(1.38)"/>
<use href="#rock" transform="translate(21 -64) scale(1.55 2.1)"/>
<use href="#rock" transform="translate(-27 -59) scale(.9 1.3)"/>
<use href="#palm" transform="translate(-119 -33) rotate(-14) scale(.95)"/>
<use href="#palm" transform="translate(122 -13) rotate(12) scale(1.19)"/>
<use href="#bush" x="64" y="-39"/><use href="#bush" x="-102" y="1"/>
<use href="#bush" x="157" y="16"/>
<use href="#flower" x="-143" y="-13"/><use href="#flower" x="176" y="-14"/>
<use href="#rock" transform="translate(156 43) scale(.68)"/><use href="#rock" transform="translate(187 39) scale(.36)"/>
<use href="#bush" transform="translate(109 75) scale(.65)"/><use href="#flower" transform="translate(95 54) scale(.72)"/>
</g>
</g>
</defs>
<g id="shallows" fill="#83e9de" stroke="#83e9de" stroke-linejoin="round" opacity=".34" pointer-events="none" aria-hidden="true"></g>
<g id="water"></g><g id="world"></g>
<g id="island" class="lift">
<use href="#islandCoast"/>
<use href="#islandTrees"/>
<g class="trail" fill="none" stroke-linecap="round">
<path class="track" d="M-123 54 C-98 12 -60 24 -43 48 S-8 85 21 66 Q41 49 66 50" stroke="#ad7b36" stroke-width="28"/>
<path d="M-123 53 C-98 11 -60 23 -43 47 S-8 84 21 65 Q41 48 66 49" stroke="#ffda80" stroke-width="25"/>
<path d="M-123 53 C-98 11 -60 23 -43 47 S-8 84 21 65 Q41 48 66 49" stroke="#d59449" stroke-width="5" stroke-dasharray="4 11"/>
</g>
<g fill="#da863b"><ellipse cx="-52" cy="109" rx="8" ry="4"/><ellipse cx="-32" cy="102" rx="4" ry="3"/><ellipse cx="136" cy="95" rx="7" ry="3"/></g>
<path d="M0-22L7-7L24-5L11 7L15 23L0 14L-14 23L-10 6L-23-5L-6-7Z" transform="translate(15 113) rotate(20) scale(.69)" fill="#f26a39" class="cut"/>
${TreasureArt.map}
${Pier.svg}
<g id="kid" visibility="hidden" pointer-events="none" role="img" aria-label="กัปตันโจรสลัดตัวน้อย">
 <ellipse rx="29" ry="6" fill="#51361966"/>
 <g id="stride" class="cut">
  <g class="armedKid" transform="translate(-54 -128) scale(.22)">${LittleHero.armed('mapCaptain',LittleHero.DEFAULT_LOOK)}</g>
  <g class="walkingKid" transform="translate(-44 -131) scale(.22)">${LittleHero.walking()}</g>
  <g class="captainPlume" style="display:none" transform="translate(11 -15)" stroke-linejoin="round" stroke-linecap="round">
   <path d="M21-112Q13-132 39-138L36-129L40-131Q38-115 21-112Z" fill="#9363dd" stroke="#452140" stroke-width="2"/>
   <path d="M21-112Q26-124 34-131" stroke="#ffde70" fill="none" stroke-width="2"/>
   <circle cx="21" cy="-112" r="4" fill="#ffb626" stroke="#63341b" stroke-width="1.5"/>
  </g>
  <text id="crown" style="display:none" text-anchor="middle" y="-152" font-size="34">👑</text>
 </g>
</g><g id="flowers" style="display:none"><use href="#flower" x="-49" y="-44"/><use href="#flower" x="98" y="-17"/><use href="#flower" x="45" y="111"/></g></g>
<g id="target" visibility="hidden"><ellipse rx="23" ry="10" fill="none" stroke="white" stroke-width="3" stroke-dasharray="5 4"/></g>
</svg>
<svg id="mapShips" xmlns="http://www.w3.org/2000/svg" aria-label="เรือและถังคำใบ้">
<defs><g id="float">
<ellipse class="ring" rx="55" ry="17" fill="none" stroke="#c6ffff" stroke-width="3"/>
<ellipse rx="51" ry="12" fill="#04365588"/>
<g class="bob"><circle cy="-51" r="92" fill="url(#shine)" opacity=".64"/>
<path d="M-32-70Q-46-33-31 0Q0 12 31 0Q46-33 32-70Z" fill="#b85a24" stroke="#783e22" stroke-width="4"/>
<path d="M-19-66Q-28-33-18 2M0-65V5M19-66Q28-33 18 2" fill="none" stroke="#793718" stroke-width="4"/>
<path d="M-36-54Q0-41 36-54M-36-17Q0-5 36-17" fill="none" stroke="#433442" stroke-width="10"/>
<path d="M-36-58Q0-45 36-58M-36-21Q0-9 36-21" fill="none" stroke="#ffe082" stroke-width="3"/>
<ellipse cy="-70" rx="32" ry="10" fill="#693119" stroke="#ffbc48" stroke-width="6"/>
<use href="#spark" class="star" y="-113"/><use href="#spark" class="star" x="-49" y="-80" style="animation-delay:-.65s"/><use href="#spark" class="star" x="49" y="-64" style="animation-delay:-1s"/></g>
<use href="#wave" transform="translate(0 5) scale(1.25 .8)"/></g></defs>
${pirateShip}
<g id="barrel" tabindex="0" role="button" aria-label="เก็บถังคำใบ้"><use href="#float"/></g>
</svg>`,
  compass: `<svg id="compass" viewBox="-80 -80 160 160" role="img">
 <g id="dial">
  <circle r="76" fill="#67412b" stroke="#fff4c9" stroke-width="3"/>
  <circle r="70" fill="#fff4d2" stroke="#ffba47" stroke-width="6"/>
  <circle r="63" fill="none" stroke="#c79250" stroke-width="4" stroke-dasharray="2 6.247"/>
  <path d="M-38-38L0-10L38-38L10 0L38 38L0 10L-38 38L-10 0Z" fill="#edcc8d"/>
  <g id="needle">
   <path d="M0-39L12 0L0 39L-12 0Z" fill="#175477" stroke="#fff" stroke-width="2"/>
   <path d="M0-39L12 0H-12Z" fill="#e42e26"/><path d="M0-39V0H-12Z" fill="#ff7642"/>
   <circle r="7" fill="#ffc242" stroke="#804021" stroke-width="3"/>
  </g>
  <text id="northLabel" text-anchor="middle" y="8" font-family="Arial,sans-serif" font-size="23" font-weight="900" fill="#b5221b">N</text>
 </g>
</svg>`,
  barrelPreview: `<svg viewBox="-94 -148 188 196" role="img" aria-label="ถังสมบัติลอยน้ำ"><use href="#float"/></svg>`,
  dialPreview: `<svg viewBox="-80 -80 160 160" role="img"><use href="#dial"/></svg>`,
  hintIcon: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#1b657b" stroke="#ec9f2d" stroke-width="3"/><path fill="#fff5cc" d="M8 32L15 15L25 25Z"/><path fill="#ff6743" d="M32 8L15 15L25 25Z"/></svg>`,
  grain: `<svg id="grain"><filter id="fibers"><feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#fibers)"/></svg>`,
  heart: `<div class="life" aria-hidden="true"><svg class="empty" viewBox="0 0 24 24"><path d="M12 21C10 19 2 14 2 8A5.5 5.5 0 0 1 12 5A5.5 5.5 0 0 1 22 8C22 14 14 19 12 21Z"/></svg><svg class="left" viewBox="0 0 24 24"><path d="M12 21C10 19 2 14 2 8A5.5 5.5 0 0 1 12 5A5.5 5.5 0 0 1 22 8C22 14 14 19 12 21Z"/></svg><svg class="right" viewBox="0 0 24 24"><path d="M12 21C10 19 2 14 2 8A5.5 5.5 0 0 1 12 5A5.5 5.5 0 0 1 22 8C22 14 14 19 12 21Z"/></svg></div>`
};
for (const slot of document.querySelectorAll('template[data-art]')) {
  slot.insertAdjacentHTML('beforebegin', artwork[slot.dataset.art]);
  slot.remove();
}

const mapShips=document.getElementById('mapShips');
const nodes=[];
function drawShallows(islands){
 // A centered stroke extends half its width beyond the scaled shoreline.
 $('shallows').innerHTML=islands.map(({x,y,s})=>
  '<use href="#shore" transform="translate('+x+' '+y+') scale('+s+')" stroke-width="'+(2*shallowWaterDistance/s)+'"/>'
 ).join('');
}
// Keep the overview background in a separate native SVG paint layer.
function syncMapBackdrop(overview){
 const water=$('water'),shallows=$('shallows');
 let bg=$('mapBackdrop');
 if(!overview){
   if(bg){
     $('world').before(shallows,water);
     bg.remove()
   }
   return
 }
 if(!bg){
   bg=document.createElementNS(sea.namespaceURI,'svg');
   bg.id='mapBackdrop';
   bg.setAttribute('aria-hidden','true');
   sea.after(bg);
   bg.append(shallows,water)
 }
 bg.setAttribute('viewBox',sea.getAttribute('viewBox'))
}
// Share the static tree canopy as vector artwork. Keep the shoreline,
// dock, paths and animated children live under their original island filter.
function cacheIslandTrees(){
 const trees=[...$('world').querySelectorAll('use[href="#islandTrees"]')];
 if(!trees.length)return;
 const {x,y,width,height}=trees[0].getBBox();
 if(!width||!height)return;
 // Leave a generous transparent border for nested palm shadows.
 const bounds=[x-width/2,y-height/2,width*2,height*2];
 const defs=['leaf','palm','bush','rock','flower','islandTrees'].map(id=>$(id).outerHTML).join('');
 const filter=getComputedStyle($('islandTrees').querySelector('.cut')).filter;
 const svg='<svg xmlns="'+sea.namespaceURI+'" viewBox="'+bounds.join(' ')+'"><style>.cut{filter:'+filter+'}</style><defs>'+defs+'</defs><use href="#islandTrees"/></svg>';
 const href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 for(const tree of trees){
   const image=document.createElementNS(sea.namespaceURI,'image');
   ['x','y','width','height'].forEach((key,i)=>image.setAttribute(key,bounds[i]));
   image.setAttribute('pointer-events','none');
   image.onload=()=>{
     if(tree.isConnected)tree.remove()
   };
   image.setAttribute('href',href);
   tree.after(image)
 }
}
function draw(){
 drawShallows(state.islands);
 $('world').replaceChildren();nodes.length=0;
 state.islands.forEach((o,i)=>{
 const el=template.cloneNode(true);el.dataset.idx=i;nodes.push(el);
 el.querySelector('#flowers').style.display=i%2?'':'none';
 if(i<skullIndex(state)){
 const pet=Illustrations.animal(state.species[i]);
 el.insertAdjacentHTML('beforeend','<g transform="translate(-86 -215) scale(1.43)"><g class="mentor cut" style="cursor:pointer;--blink:'+ (3.2+i*.57)+'s" role="img" aria-label="'+islandNames[i]+'">'+pet+'</g></g>');
 TreasureArt.setMap(el.querySelector('#chest'),!!o.open)
 }else{
 BigIsland.draw(el,o,places);
 }
 el.querySelectorAll('[id]').forEach(e=>{e.classList.add(e.id);e.removeAttribute('id')});el.removeAttribute('id');
 if(i===skullIndex(state)&&state.dragonHP===0)BigIsland.showDefeat(el);
 at(el,o.x,o.y,o.unit);$('world').append(el)
 });
 cacheIslandTrees();
 at(barrel,state.bx,state.by,.8);
 SeaMotion.observe();
 SeaFog.reset(state.seen);
 position();hint()
}
function guardian(id,challenge=false,halt=false){
 const portrait=document.createElement('div'),panel=document.createElement('div');
 portrait.className=halt?'portrait halt':'portrait';portrait.setAttribute('role','img');
 portrait.setAttribute('aria-label',['เมดูซา','คราเคน','ฉลามยักษ์','มังกร'][id]);
 paintGuardian(portrait,id,halt);
 panel.className='speech';panel.append(...gate.childNodes);
 gate.classList.add('clueScreen','guard');gate.classList.toggle('challenge',challenge);
 gate.append(portrait,panel);gate.scrollTop=0
}
