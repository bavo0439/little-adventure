// Trail junctions in the same local units as the small island artwork.
// The first three points are the cave, mountain and waterfall approaches.
const BigIsland = (() => {
 const points=[[-285,-55],[20,-155],[335,38],[-333,159],[-165,45],[15,40],[172,135],[-28,232],[203,-66]];
 const links=[[3,4],[4,0],[4,5],[0,1],[5,1],[5,6],[6,2],[6,7],[7,4],[1,8],[8,2],[8,5]];
 const lines=links.map(([a,b])=>'M'+points[a]+'L'+points[b]).join('');
 const trails='<g fill="none" stroke-linecap="round">'+
   ['#ad7b36','#ffda80','#d59449'].map((color,i)=>'<path d="'+lines+'" stroke="'+color+'" stroke-width="'+[28,25,5][i]+'" '+(i===2?'stroke-dasharray="4 11"':'')+'/>').join('')+'</g>';
 const landmarks=[
  `<path d="M-76 0L-64-61L-32-97L20-101L57-75L79-2Z" fill="#756259"/>
    <path d="M-73-9L-55-61L-23-89L27-91L50-67L8-70L-27-59Z" fill="#b69d82"/>
    <path d="M-44 0C-44-85 44-85 44 0Z" fill="#282032" stroke="#57413b" stroke-width="9"/>
    <use href="#rock" transform="translate(62 4) scale(.54)"/> `,
  `<path fill="#62545b" d="M-125 0L-86-90L-55-67L-25-140L26-147L77-75L93-90L126 0Z"/>
    <path fill="#9b8574" d="M-121 0L-86-90L-65-34L-34-116L14-142L51-65L102 0Z"/>
    <path fill="#e4cba1" stroke="#60493d" stroke-width="5" d="M-41-30C-99-49-75-145 0-143C76-145 96-50 41-30L36 0H-36Z"/>
    <path fill="#fff0c3" d="M-59-91Q-29-159 45-117Q-20-126-59-91"/>
    <g fill="#382c33"><ellipse cx="-33" cy="-75" rx="22" ry="25"/><ellipse cx="33" cy="-75" rx="22" ry="25"/>
    <path d="M0-60L-10-38H10Z"/></g>
    <path d="M-19 0V-19M0 0V-24M19 0V-19" stroke="#755449" stroke-width="7"/>
    <use href="#rock" transform="translate(-77 1) scale(.73)"/><use href="#rock" transform="translate(78 4) scale(.65)"/>`,
  `<path fill="#78645a" d="M-90-12L-77-102L-30-128L42-116L81-85L88-8Z"/>
    <path fill="#528635" d="M-82-93L-74-116L-14-135L55-119L75-93Z"/>
    <ellipse rx="81" ry="25" fill="#159eaf" stroke="#96f4ee" stroke-width="6"/>
    <path fill="#62dbfb" d="M-32-104H30Q26-45 48-6Q0 12-45-6Q-25-59-32-104"/>
    <path d="M-22-101Q-17-50-31-14M6-98L12-32M-37-5Q-28-21-12-6Q4-23 17-7Q28-17 40-4" fill="none" stroke="#eaffff" stroke-width="9" stroke-linecap="round"/>`
 ];
 function draw(el,o,names){
  const terrain=document.createElementNS('http://www.w3.org/2000/svg','g');
  terrain.setAttribute('transform','scale('+o.s/o.unit+')');
  terrain.append(...el.querySelectorAll(':scope > use[href="#islandCoast"]'));
  const dock=el.querySelector('#dock'),{dx,dy}=Archipelago.pier(o);
  dock.setAttribute('transform','translate('+dx+' '+dy+')');
  el.replaceChildren(terrain);
  const trees=[[-212,-147],[196,-155],[414,18],[110,219]];
  const shrubs=[[-170,-96],[117,-28],[292,180],[-205,174],[55,282],[382,132]];
  const props=(kind,list)=>list.map(([x,y])=>'<use href="#'+kind+'" x="'+x+'" y="'+y+'"/>').join('');
  el.insertAdjacentHTML('beforeend',trails+props('palm',trees)+props('bush',shrubs)+
    props('flower',[[-112,-85],[102,95],[233,190],[-118,245]])+
    landmarks.map((svg,i)=>'<g role="button" aria-label="'+names[i]+'" data-place="'+i+'" transform="translate('+points[i][0]+' '+(points[i][1]-28)+')'+(i===1?' scale(1.4)':'')+'">'+svg+'</g>').join(''));
  points.slice(0,3).forEach(([x,y],i)=>{
   const slot=document.createElementNS('http://www.w3.org/2000/svg','g');
   slot.setAttribute('data-bonus',i);
   slot.setAttribute('role','button');
   slot.setAttribute('aria-label','หีบสมบัติหน้า'+names[i]);
   slot.setAttribute('transform','translate('+(x-64)+' '+(y+20)+') scale(.62)');
   slot.style.cursor='pointer';
   TreasureArt.setMap(slot,!!o.bonuses?.[i]?.opened);
   el.append(slot)
  });
  el.append(dock);
  dock.insertAdjacentHTML('beforeend','<g transform="translate('+Pier.foot.x+' '+(Pier.foot.y-54)+')">'+DockDragon+'</g>');
 }
 function route(x,y,goal){
  const dist=points.map(([a,b])=>Math.hypot(x-a,y-b));
  const start=dist.indexOf(Math.min(...dist)),queue=[[start]],seen=new Set([start]);
  for(const path of queue){
   const node=path[path.length-1];
   if(node===goal)return path.map(i=>points[i]);
   for(const [a,b] of links){
    const next=a===node?b:b===node?a:null;
    if(next!==null&&!seen.has(next)){queue.push([...path,next]);seen.add(next)}
   }
  }
 }
 // The map and fight can both be mounted. Keep SVG paint IDs local to each.
 function showDefeat(island){
  const standing=island.querySelector('.dockDragon');
  if(!standing)return;
  const colors=DragonPaint.replaceAll('id="boss','id="dockBoss');
  const fallen=FallenDragon.replaceAll('url(#boss','url(#dockBoss');
  standing.outerHTML='<g class="dockDefeat" role="img" aria-label="มังกรสามหัวพ่ายแพ้แล้ว" transform="translate(-191 -210) scale(.43)">'+colors+fallen+'</g>'
 }
 return {draw,route,showDefeat};
})();
