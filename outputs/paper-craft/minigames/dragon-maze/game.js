// Only a maze launched by the island has a voyage session.
async function prepareDragonMaze(){
 const voyage=window.frameElement?.skullMaze;
 const config=DragonMazeConfig;
 const {n,x,y,point}=DragonMaze;
 const el=id=>document.getElementById(id),board=el('board'),action=el('action');
 function resolveSound(){
  try{
   if(window.frameElement?.mazeSound)return window.frameElement.mazeSound;
  }catch{}
  if(typeof GameSound!=='undefined')return GameSound;
  return null;
 }
 function playSfx(name){
  const sound=resolveSound();
  if(!sound)return;
  try{sound[name]?.()}catch{}
 }

 let graph,sealed,keyCell,exit,start,side,path,phase='ready',drag,reward;
 let retries;
 function leave(){
  phase='exit';drag=null;
  if(voyage)return voyage.finish(false);
  const params=new URLSearchParams(location.search);
  params.set('advanced','1');
  params.set('miniGames','1');
  location.replace('../index.html?'+params);
 }
 const back=el('backToMiniGames');
 back.hidden=!!voyage;
 back.onclick=leave;

 // LittleHero uses image paths relative to the main game page.
 const hero=board.querySelector('.duelCaptain');
 hero.innerHTML=LittleHero.armed('duelCaptain').replaceAll('href="art/','href="../art/');
 const layers=new Set(Array.from(hero.querySelectorAll('image'),image=>image.getAttribute('href')));
 TreasureArt.setMap(el('closedChest'),false);
 TreasureArt.setMap(el('openChest'),true);
 await Promise.all(Array.from(layers,href=>{
  const image=new Image();
  image.src=href;
  return image.decode();
 }));

 function newMaze(){
  const saved=voyage?.progress.board;
  if(saved){
   ({graph,keyCell,exit,start,side}=saved);
   sealed=new Set(saved.sealed);
  }else{
   ({graph,sealed,keyCell,exit,start,side}=DragonMaze.generate(exit,start));
   voyage?.checkpoint({board:{graph,keyCell,exit,start,side,sealed:[...sealed]}});
  }
  path=[start];
  el('scene').dataset.side=side;
 }
function paintMaze(){
 board.setAttribute('viewBox','0 0 '+n*100+' '+n*100);
 let d='',dots='';
 graph.forEach((links,i)=>{
  const a=x(i)*100,b=y(i)*100;
  if(x(i)?!links.includes(i-1):i!==exit)d+='M'+a+' '+b+'v100';
  if(y(i)?!links.includes(i-n):i!==exit)d+='M'+a+' '+b+'h100';
  if(x(i)===n-1&&i!==exit)d+='M'+(a+100)+' '+b+'v100';
  if(y(i)===n-1&&i!==exit)d+='M'+a+' '+(b+100)+'h100';
  if(sealed.has(i)){
   dots+='<g transform="translate('+a+' '+b+')"><rect width="100" height="100" fill="#738ca0"/><path d="M0 48H100M36 0V48M67 48V100" stroke="#395368" stroke-width="9"/></g>';
   return;
  }
  dots+='<circle cx="'+(a+50)+'" cy="'+(b+50)+'" r="5" fill="#dabe89"/>';
 });
 el('floor').innerHTML=dots;
 el('walls').innerHTML=['#243e51','#45657a','#648297'].map((c,i)=>'<path d="'+d+'" transform="translate(0 '+[4,0,-4][i]+')" stroke="'+c+'" stroke-width="'+[17,17,6][i]+'" fill="none" stroke-linejoin="round" stroke-linecap="round"/>').join('');
}
function drawChest(open=false){
 const box=el('chest');
 const vertical=side==='left'||side==='right';
 box.style.left=vertical?'50%':(x(exit)+.5)*100/n+'%';
 box.style.top=vertical?(y(exit)+.5)*100/n+'%':'50%';
 box.querySelector('use').setAttribute('href',open?'#openChest':'#closedChest');
}
function play(){
 if(phase==='won'){
  newMaze();paintMaze();drawChest();
 }
 retries=voyage?.progress.retries??config.retries;
 action.hidden=false;el('result').hidden=true;
 if(!voyage)reward=pick(rollSkullBonuses());
 resetPath(voyage?.progress.path);
}
function checkpoint(){
 if(voyage)voyage.checkpoint({path:path.slice(),retries});
}
function resetPath(savedPath){
 drag=null;path=savedPath?.slice()??[start];phase='draw';
 action.disabled=retries>0&&path.length===1;
 action.textContent=retries>0?'↻ ลองใหม่ ('+retries+')':'ออก';
 draw();
 checkDeadEnd();
 checkpoint();
}
function checkDeadEnd(announce=false){
 if(graph[path.at(-1)].some(j=>!path.includes(j)&&(path.includes(keyCell)||j!==exit)))return;
 const wasStuck=phase==='stuck';
 phase='stuck';drag=null;
 el('hint').textContent=retries>0?'ทางตันแล้ว กดลองใหม่เพื่อเริ่มจากต้นทาง':'ทางตันแล้ว กดออกเพื่อจบเกม';
 if(announce&&!wasStuck)playSfx('mazeDeadEnd');
}
function draw(){
 const has=path.includes(keyCell);
 el('trail').setAttribute('points',path.map(point).join(' '));
 el('pickup').setAttribute('transform','translate('+point(keyCell)+')');
 el('pickup').style.display=has?'none':'';
 el('hero').setAttribute('transform','translate('+point(path.at(-1))+')');
 el('chest').classList.toggle('lit',has);
 el('status').textContent=has?'🔑 ได้กุญแจแล้ว':'🔑 กุญแจ 0 / 1';
 el('hint').textContent=has?'ระวังทางตัน • หาทางไปเปิดหีบ':'ลากกัปตันไปเก็บกุญแจ • ห้ามทับเส้นเดิม';
}
function step(i){
 if(phase!=='draw')return;
 const u=path.at(-1);
 if(i===u)return;
 let error='';
 if(!graph[u].includes(i))error='ผ่านกำแพงไม่ได้';
 else if(path.includes(i))error='ห้ามทับเส้นเดิม';
 else if(i===exit&&!path.includes(keyCell))error='เก็บกุญแจก่อนเปิดหีบ';
 if(error){el('hint').textContent=error+' • ลากต่อจากกัปตัน';playSfx('mazeBump');return false}
 const pickedKey=i===keyCell&&!path.includes(keyCell);
 path.push(i);action.disabled=false;draw();
 if(pickedKey)playSfx('mazeKey');
 if(i===exit){
  phase='won';drag=null;
  drawChest(true);
  playSfx('mazeChest');
  if(voyage){
   voyage.finish(true);
   return true;
  }
  el('hint').textContent='เปิดหีบสมบัติสำเร็จ!';
  el('result').innerHTML='<strong>สมบัติเป็นของเจ้า!</strong>🪙 '+reward.coin+' เหรียญ · 🍎 อาหาร&nbsp;'+reward.food;
  el('result').hidden=false;el('status').textContent='ใช้กุญแจแล้ว';action.textContent='เล่นอีกครั้ง';
 }else{
  checkDeadEnd(true);
  checkpoint();
 }
 return true;
}
function coord(e){
 const r=board.getBoundingClientRect();
 return [(e.clientX-r.left)*n/r.width,(e.clientY-r.top)*n/r.height];
}
board.onpointerdown=e=>{
 if(phase!=='draw'||drag||e.button!==0)return;
 const [a,b]=coord(e),u=path.at(-1);
 if(Math.hypot(a-x(u)-.5,b-y(u)-.5)>config.grab){el('hint').textContent='เริ่มลากจากตัวกัปตัน';return}
 board.setPointerCapture(e.pointerId);drag={id:e.pointerId,a:x(u)+.5,b:y(u)+.5};
};
board.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const [a,b]=coord(e),{a:s,b:t}=drag,count=Math.ceil(Math.hypot(a-s,b-t)*config.samples);
 for(let j=1;j<=count&&drag;j++){
  const h=s+(a-s)*j/count,v=t+(b-t)*j/count,u=path.at(-1);
  const dx=h-x(u)-.5,dy=v-y(u)-.5;
  if(Math.max(Math.abs(dx),Math.abs(dy))<config.threshold){drag.blocked=false;continue}
  if(drag.blocked||h<0||v<0||h>=n||v>=n)continue;
  if(Math.min(Math.abs(dx),Math.abs(dy))>config.tolerance)continue;
  const next=Math.abs(dx)>Math.abs(dy)?u+Math.sign(dx):u+n*Math.sign(dy);
  if(!step(next)&&drag)drag.blocked=true;
 }
 if(drag)Object.assign(drag,{a,b});
};
board.onlostpointercapture=board.onpointercancel=board.onpointerup=e=>{if(drag?.id===e.pointerId)drag=null};
 action.onclick=()=>{
  if(phase==='won')return play();
  if(phase!=='draw'&&phase!=='stuck')return;
  if(!retries)return leave();
  if(path.length>1){retries--;playSfx('mazeReset');resetPath()}
 };
 newMaze();
 paintMaze();
 drawChest();
 draw();
 el('hint').textContent='ลากผ่านกุญแจไปหาหีบ • ห้ามทับเส้นเดิม';
 el('status').textContent=voyage?voyage.name:'ลองใหม่ได้ '+config.retries+' ครั้ง';
 return play;
}
