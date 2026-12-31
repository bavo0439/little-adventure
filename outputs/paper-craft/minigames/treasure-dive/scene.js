async function prepareTreasureDive(){
 // แคชแผนที่รุ่นก่อนยังไม่มีเวลาโหลดขั้นต่ำ ใช้ระยะว่ายหนึ่งรอบเฉพาะกรณีนั้น
 const minMs=TreasureDiveConfig.loadingMinMs??TreasureDiveConfig.strokeSeconds*1000;
 const loadingVisible=new Promise(resolve=>setTimeout(resolve,minMs));
 const el=id=>document.getElementById(id);
 const {chestCoins,columns,rows,stepMs,strokeSeconds}=TreasureDiveConfig;
 const {initialOxygen,capacity,stepCost,bubbleCount,bubbleOxygen,enemyDamage,eelDamage,hitNoticeMs}=DiveRoundConfig;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 el('boat').innerHTML=pirateShip;
 TreasureArt.setMap(el('chest'),false);
 const chestReady=new Promise((resolve,reject)=>{
  const image=el('chest').querySelector('image');
  image.addEventListener('load',resolve,{once:true});
  image.addEventListener('error',reject,{once:true});
 });

 // เก็บแนวคางจาก Dragon Fight แล้วตัดหมวกและผ้าโพกเฉพาะฉากนี้
 const parts=document.createElementNS('http://www.w3.org/2000/svg','g');
 parts.innerHTML=LittleHero.armed('diving').replaceAll('href="art/','href="../art/');
 const clip=parts.querySelector('#divingFace');
 el('portrait').append(clip,clip.nextElementSibling);

 const stroke=(node,angles,offset=0)=>{
  if(reduced)return;
  node.animate(angles.map(angle=>({transform:'rotate('+angle+'deg)',easing:'ease-in-out'})),
   {duration:strokeSeconds*1000,delay:-offset*strokeSeconds*1000,iterations:Infinity});
 };
 for(const side of [-1,1]){
  const limb=(id,x,y,markup)=>{
   const joint=document.createElementNS('http://www.w3.org/2000/svg','g');
   joint.setAttribute('transform',`scale(${side} 1) translate(${x} ${y})`);
   joint.innerHTML='<g>'+markup+'</g>';
   el(id).append(joint);
   return joint.firstElementChild;
  };
  const leg=limb('legs',37,96,`
    <path stroke="#102a46" stroke-width="59" stroke-linecap="round" d="M0 0L8 89"/>
    <g transform="translate(8 89)"><g>
     <path stroke="#183f62" stroke-width="48" stroke-linecap="round" d="M0 0L0 76"/>
     <path fill="#ffae23" stroke="#542b32" stroke-linejoin="round" stroke-width="9" d="M-24 63Q0 42 24 63L48 186Q0 169-42 184Z"/>
     <path fill="#fff072" d="M-16 84H16L27 164L7 160L0 110L-5 160L-24 164Z"/>
    </g></g>`);
  const phase=side===1?0:.5;
  stroke(leg,[-9,-31,-9],phase);
  stroke(leg.querySelector('g g'),[20,-12,20],phase+.13);
  const arm=limb('arms',66,-55,`
   <path stroke="#102945" stroke-width="51" stroke-linecap="round" d="M0 0L113 0"/>
   <g transform="translate(113 0)"><g>
    <path stroke="#154663" stroke-width="43" stroke-linecap="round" d="M0 0H105"/>
    <path stroke="#ffbb32" stroke-width="47" d="M73 0H98"/>
    <path fill="#ffbe81" stroke="#633336" stroke-width="8" d="M100-18Q129-46 132-24C183-28 180 36 102 21Z"/>
   </g></g>`);
  stroke(arm,[-31,-11,36,22,-31]);
  stroke(arm.querySelector('g g'),[-9,24,31,-12,-9]);
 }
 stroke(el('swimmer'),[-4,4,-4]);
 // จับตำแหน่งปากเฉพาะตอนปล่อย แต่ละฟองจึงลอยขึ้นได้อิสระจากท่าว่าย
 function exhale({target}){
  const bubble=target.parentNode;
  const mouth=el('ocean').getScreenCTM().inverse().multiply(el('regulator').getScreenCTM());
  bubble.setAttribute('transform',`translate(${mouth.e} ${mouth.f})`);
  bubble.style.opacity=getComputedStyle(el('diver')).opacity;
 }
 if(!reduced){
  const breath=el('breath');
  breath.addEventListener('animationstart',exhale);
  breath.addEventListener('animationiteration',exhale);
  breath.innerHTML=Array.from({length:6},(_,i)=>
   `<g><use href="#air" style="animation-delay:${i*.31}s"/></g>`).join('');
 }

 const use=(name,x,y,size,color='',flip=1)=>
  `<use href="#${name}" color="${color}" transform="translate(${x} ${y}) scale(${size*flip} ${size})"/>`;
 function layout(){
  const width=1000*el('ocean').clientWidth/el('ocean').clientHeight;
  const edge=width/2, span=Math.min(edge,680);
  el('ocean').setAttribute('viewBox',`${-edge} 0 ${width} 1000`);
  el('horizon').innerHTML=`<circle fill="#fff8c5" cx="${span*.55}" cy="89" r="48"/>`+
    use('cloud',-span*.85,127,1.25)+use('cloud',span*.78,151,1.45)+use('cloud',span*.19,81,.53);
  let rays='',reef='',fish='';
  for(let x=-edge-220;x<edge+380;x+=365){
   rays+=`<path fill="url(#light)" d="M${x} 207h85l-202 640h-224ZM${x+112} 207h24l-105 480h-71Z"/>`;
   reef+=`<path fill="#12497e" d="M${x} 906v-210q34-99 90-58l59 110 57-24 40 59 119-94v217Z"/>`;
  }
  reef+=`<path fill="#2696ae" d="M${-edge} 816Q0 932 ${edge} 804V1000H${-edge}Z"/>
   <path fill="#c88b68" d="M${-edge} 866Q0 822 ${edge} 863V1000H${-edge}Z"/>
   <path fill="#ffdc94" d="M${-edge} 887Q0 832 ${edge} 870V973Q0 898 ${-edge} 979Z"/>`;
  for(let i=0;i<width/9;i++){
   const x=(i*.618034%1)*width-edge;
   reef+=`<circle fill="#cd8855" cx="${x}" cy="${885+i*23%90}" r="${i%4+1}"/><circle fill="#b7ffff" opacity=".45" cx="${x}" cy="${252+i*67%568}" r="${1+i%3}"/>`;
  }
  for(const s of [-1,1]){
   for(let i=0;i<5;i++)fish+=use('fish',s*(span*.66+i*42), (s<0?518:356)+Math.sin(i*2)*41,.5+i%3*.2,s<0?'#ffb33a':'#ff7271',s);
   for(let x=Math.max(158,span*.68);x<edge+210;x+=230){
    reef+=use('kelp',s*(x+69),893,1.43,'#077673',s)+use('coral',s*x,918,.98,s<0?'#fc6678':'#ffa950',s)
     +use('kelp',s*(x+26),947,.75,'#1ac6a6',-s)
     +`<path fill="#143660" d="M${s*(x-96)} 1000q${s*90}-157 ${s*169}-70q${s*113}-126 ${s*193} 70Z"/>`
     +use('coral',s*(x+119),995,1.15,'#be63c5',-s);
   }
  }
  el('reef').innerHTML=reef;
  el('shoal').innerHTML=fish;
  el('rays').innerHTML=rays;
  const top=211, height=642, boardWidth=Math.min(width*.96,920);
  Object.assign(grid.style,{
   top:top/10+'%',height:height/10+'%',width:boardWidth/width*100+'%',
   gridTemplateColumns:`repeat(${columns},1fr)`,gridTemplateRows:`repeat(${rows},1fr)`
  });
  const w=boardWidth/columns,h=height/rows;
  const center=x=>(x+.5-columns/2)*w;
  const boatScale=Math.min(width<1000 ? .54 : .88,(edge-Math.abs(center(home)))/120);
  const waterline=207;
  el('boat').setAttribute('transform',`translate(${center(home)} ${waterline}) scale(${boatScale})`);
  el('returnLadder').setAttribute('transform',`translate(${center(home)} ${waterline}) scale(${Math.min(1,w/72)} ${(top+h/2-waterline)/56})`);
  el('prize').setAttribute('transform',`translate(${center(chestCol)} ${top+(chestRow+.5)*h}) scale(${Math.min(w,h)/165}) translate(0 53)`);
  position=(x,y)=>`translate(${center(x)}px,${top+(y+.5)*h}px)`;
  cellHeight=h;
  surfaceDepth=top+h/2-waterline;
  climbHeight=surfaceDepth+boatScale*62;
  scale=Math.min(w,h)/660;
  deckHeight=surfaceDepth+boatScale*49+scale*360*.52;
  el('entrySplash').setAttribute('transform',`translate(${center(home)} ${waterline})`);
  render();
 }
 const grid=el('waterGrid'), diver=el('diver'), tilt=el('tilt');
 const chestRow=rows-1;
 let home,chestCol;
 let cargo=DiveInventory.empty(),wallet;
 try{wallet=DiveInventory.read()}catch{wallet=null}
 el('coin').innerHTML=GoldCoinArt;
 let phase='ready';
 let col,row=0,remaining=initialOxygen,angle=180,position,scale,climbHeight,surfaceDepth,deckHeight,cellHeight;
 const directions=[
  {key:'ArrowUp',dx:0,dy:-1,label:'ขึ้น',angle:0},
  {key:'ArrowRight',dx:1,dy:0,label:'ขวา',angle:90},
  {key:'ArrowDown',dx:0,dy:1,label:'ลง',angle:180},
  {key:'ArrowLeft',dx:-1,dy:0,label:'ซ้าย',angle:270}
 ];
 const cells=Array.from({length:columns*rows},(_,i)=>{
  const cell=document.createElement('button');
  cell.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#07557a" stroke="#bfffff" stroke-width="2"/><path d="M13 25L24 14L35 25M24 14V35" stroke="white" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  cell.onclick=()=>move(i%columns-col,Math.floor(i/columns)-row);
  grid.append(cell);
  return cell;
 });
 const bubbles=new Set(),treasures=new Map();
 function enemy(id,label,art){
  const node=document.createElement('div');
  node.id=id;
  node.className='diveEnemy';
  node.setAttribute('aria-hidden','true');
  node.innerHTML=art;
  node.style.width=100/columns+'%';
  node.style.height=100/rows+'%';
  grid.append(node);
  return {node,label};
 }
 const eel=enemy('diveEel','ปลาไหลไฟฟ้า',animalClueArt('eel'));
 eel.node.firstElementChild.insertAdjacentHTML('beforeend',
  '<path d="M94 3L72 34H86L77 58L112 23H96L109 3Z" fill="#ffed43" stroke="#663813" stroke-width="4" stroke-linejoin="round"/>');
 const enemies=[
  enemy('diveShark','ฉลาม',FishingArt.fish('large',FishingArt.types.large.findIndex(([name])=>name==='ฉลาม'))),
  enemy('diveOctopus','ปลาหมึก',animalClueArt('octopus')),eel
 ];
 function electrified(x,y){
  return !eel.node.hidden&&Math.abs(x-eel.slot%columns)+Math.abs(y-Math.floor(eel.slot/columns))===1;
 }
 const zap=el('eelZapArt').content.firstElementChild.cloneNode(true);
 zap.style.width=100/columns+'%';
 zap.style.height=100/rows+'%';
 const attack=el('attackArt').content.firstElementChild.cloneNode(true);
 attack.style.width=zap.style.width;
 attack.style.height=zap.style.height;
 grid.append(attack,zap);
 let zapSound,attackSound;
 function stopEffects(){
  attack.getAnimations({subtree:true}).forEach(a=>a.cancel());
  attackSound?.stop();
  attackSound=null;
  for(const node of [zap,zap.firstElementChild,tilt])node.getAnimations().forEach(a=>a.cancel());
  zapSound?.stop();
  zapSound=null;
 }
 function floatAmount(id,count,afterPickup=false){
  const {pickupMs,pickupGain}=DiveRoundConfig;
  const air=id==='air',delay=reduced?0:stepMs*.75;
  const damage=count<0;
  const badge=document.createElement('span');
  badge.className=damage?'pickup damage':'pickup';
  badge.style.left=(col+.5)*100/columns+'%';
  badge.style.top=(row+.5)*100/rows+'%';
  badge.innerHTML=(air?'<b>O₂</b>':DiveInventory.icon(id))+(damage?'−':'+')+Math.abs(count);
  grid.append(badge);
  const motion={opacity:[0,1,1,1,0]};
  if(!reduced)motion.transform=['translate(-50%,-30%) scale(.55)','translate(-50%,-100%) scale(1.14)','translate(-50%,-125%)','translate(-50%,-160%)'];
  const wait=afterPickup?pickupMs*(reduced?1:.65):0;
  badge.animate(motion,{delay:delay+wait,duration:pickupMs,fill:'both'}).onfinish=()=>badge.remove();
  if(damage||!pickupGain||document.hidden)return;
  const ctx=GameSound.context();
  if(!ctx)return;
  const notes=air?[460,720]:id==='coins'?[659,831,988,1319]:[659,988,1319];
  notes.forEach((hz,i)=>{
   const start=ctx.currentTime+delay/1000+i*.075;
   const tone=ctx.createOscillator(),gain=ctx.createGain();
   tone.frequency.setValueAtTime(hz,start);
   if(air)tone.frequency.exponentialRampToValueAtTime(hz*2,start+.1);
   gain.gain.setValueAtTime(0,start);
   gain.gain.linearRampToValueAtTime(pickupGain,start+.01);
   gain.gain.exponentialRampToValueAtTime(.0001,start+(air?.14:.32));
   tone.connect(gain).connect(GameSound.output?.()||ctx.destination);
   tone.onended=()=>{tone.disconnect();gain.disconnect()};
   tone.start(start);
   tone.stop(start+.33);
  });
 }
 function playAttack(shark){
  const {attackMs,attackGain}=DiveRoundConfig;
  const delay=reduced?0:stepMs*.75;
  const timing={delay,duration:attackMs};
  const bite=attack.querySelector('#bite'),ink=attack.querySelector('#ink');
  bite.style.display=shark?'':'none';
  ink.style.display=shark?'none':'';
  attack.style.transform=`translate(${col*100}%,${row*100}%)`;
  attack.animate({opacity:[1,1,.94,0]},timing);
  if(!reduced){
   if(shark){
    [...bite.children].forEach((jaw,i)=>{
     const direction=i?1:-1;
     jaw.animate({transform:[24,0,0,12].map(y=>'translateY('+direction*y+'px)')},timing);
    });
   }else ink.animate({transform:['scale(.1)','scale(1.14)','scale(1)','translateY(-10px) scale(1.2)']},timing);
  }
  if(!attackGain||document.hidden)return;
  const ctx=GameSound.context();
  if(!ctx)return;
  const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*attackMs/1000),ctx.sampleRate);
  const samples=buffer.getChannelData(0);
  let phase=0,filtered=0;
  for(let i=0;i<samples.length;i++){
   const t=i/samples.length,noise=Math.random()*2-1;
   filtered+=.13*(noise-filtered);
   if(shark){
    const snap=Math.max(0,t-1/3);
    const crunch=t<1/3?t*.6:Math.exp(-16*snap)+.45*Math.exp(-40*Math.abs(snap-.11));
    samples[i]=attackGain*crunch*(noise*.6+.4*Math.sin(340*snap));
   }else{
    const pulse=.5+.5*Math.sin(25*t);
    phase+=2*Math.PI*(100+380*(1-t)*pulse)/ctx.sampleRate;
    samples[i]=attackGain*Math.sin(Math.PI*t)*(filtered*1.4+.42*pulse*Math.sin(phase));
   }
  }
  const sound=ctx.createBufferSource();
  sound.buffer=buffer;
  sound.connect(GameSound.output?.()||ctx.destination);
  sound.onended=()=>{
   sound.disconnect();
   if(attackSound===sound)attackSound=null;
  };
  attackSound=sound;
  sound.start(ctx.currentTime+delay/1000);
 }
 function playZap(){
  const {zapMs,zapGain,zapHz}=DiveRoundConfig;
  const delay=reduced?0:stepMs*.75;
  const dx=eel.slot%columns-col,dy=Math.floor(eel.slot/columns)-row;
  zap.style.transform=`translate(${col*100}%,${row*100}%)`;
  zap.firstElementChild.setAttribute('transform',`rotate(${Math.atan2(dy,dx)*180/Math.PI} 50 50)`);
  zap.animate({opacity:[1,1,.86,0]},{delay,duration:zapMs});
  if(!reduced){
   zap.firstElementChild.animate({translate:['0','2px -3px','-3px 2px','2px 3px','0']},
    {delay,duration:zapMs,easing:'steps(5,end)'});
   tilt.animate({translate:['0','-4px','4px','-3px','3px','-2px','2px','0']},{delay,duration:zapMs});
  }
  if(!zapGain||document.hidden)return;
  const ctx=GameSound.context();
  if(!ctx)return;
  const start=ctx.currentTime+delay/1000,duration=zapMs/1000;
  const tone=ctx.createOscillator(),volume=ctx.createGain();
  tone.type='sawtooth';
  tone.frequency.setValueCurveAtTime([zapHz,zapHz*.36,zapHz*.78,zapHz*.18,zapHz*.43,zapHz*.08],start,duration);
  volume.gain.setValueCurveAtTime([0,zapGain,zapGain*.24,zapGain*.82,zapGain*.1,zapGain*.5,0],start,duration);
  tone.connect(volume).connect(GameSound.output?.()||ctx.destination);
  tone.onended=()=>{
   tone.disconnect();
   volume.disconnect();
   if(zapSound===tone)zapSound=null;
  };
  zapSound=tone;
  tone.start(start);
  tone.stop(start+duration);
 }
 const enemyAt=i=>enemies.find(e=>!e.node.hidden&&e.slot===i);
 const pose=e=>`translate(${e.slot%columns*100}%,${Math.floor(e.slot/columns)*100}%)`;
 let hitNotice;
 function inEnemyZone(e,y){
  if(e===eel)return y===rows-1;
  if(y<1||y>=rows-1)return false;
  return e.node.id==='diveShark'?y<=DiveRoundConfig.sharkRows:y>DiveRoundConfig.sharkRows;
 }
 function placeEnemies(available){
  stopEffects();
  const free=GameRandom.shuffle(available.filter(i=>!treasures.has(i)&&!bubbles.has(i)));
  for(const e of enemies){
   if(e!==eel)e.slot=free.find(i=>inEnemyZone(e,Math.floor(i/columns)));
   e.heading=GameRandom.pick([-1,1]);
   e.node.hidden=e.slot===undefined;
   e.node.getAnimations().forEach(a=>a.cancel());
  }
  clearTimeout(hitNotice);
  el('enemyHit').textContent='';
 }
 const entryPose=el('entryPose'),standing=[];
 function standOnDeck(){
  el('breath').style.visibility='hidden';
  angle=0;
  if(!standing.length){
   for(const id of ['arms','legs']){
    for(const joint of el(id).children){
     const limb=joint.firstElementChild;
     for(const [node,deg] of [[limb,id==='arms'?68:-5],[limb.lastElementChild.firstElementChild,0]]){
      standing.push(node.animate([{transform:'rotate('+deg+'deg)'},{transform:'rotate('+deg+'deg)'}],
       {duration:1,fill:'both'}));
     }
    }
   }
  }
 }
 async function startRound(){
  grid.querySelectorAll('.pickup').forEach(node=>node.remove());
  const {jumpMs,splashMs}=TreasureDiveConfig;
  phase='jumping';
  render();
  if(!reduced){
   const deck=-deckHeight;
   const jump=entryPose.animate([
    {translate:'0 '+deck+'px',scale:'.52',offset:0},
    {translate:'0 '+deck+'px',scale:'.52',offset:.35},
    {translate:'0 '+(deck+5)+'px',scale:'.55 .44',offset:.48,easing:'ease-out'},
    {translate:'0 '+(deck-31)+'px',scale:'.64',offset:.71,easing:'ease-in'},
    {translate:'0 '+(-surfaceDepth-35)+'px',scale:'.75'}
   ],{duration:jumpMs,fill:'forwards'});
   for(const joint of el('arms').children){
    joint.firstElementChild.animate({transform:['rotate(68deg)','rotate(-42deg)','rotate(12deg)']},
     {delay:jumpMs*.46,duration:jumpMs*.54});
   }
   await jump.finished;
   jump.cancel();
  }
  standing.splice(0).forEach(a=>a.cancel());
  phase='splashing';
  GameSound.hookSplash();
  entryPose.style.translate='';
  entryPose.style.scale='';
  angle=180;
  tilt.style.transform='rotate(180deg) scale('+scale+')';
  const splash=el('entrySplash');
  splash.animate({opacity:[0,1,1,0]}, {duration:splashMs});
  if(!reduced){
   for(const part of splash.children){
    part.animate({transform:part===splash.firstElementChild?
     ['scale(.2)','scale(1.45)']:['scale(.12)','scale(1)','translateY(8px) scale(1.12,.2)']},
     {duration:splashMs,easing:'ease-out'});
   }
   await entryPose.animate([
    {translate:'0 '+(-surfaceDepth-35)+'px',scale:'.75',rotate:'-180deg'},
    {translate:'0 -10px',scale:'1',rotate:'-65deg'},
    {translate:'0 0',scale:'1',rotate:'0deg'}
   ],{duration:splashMs,easing:'ease-out'}).finished;
  }
  el('breath').style.visibility='';
  phase='search';
  render();
 }
 function swimEnemies(){
  // เลือกปลายทางพร้อมกันทั้งสามตัว ย้อนเลือกใหม่ถ้าเพื่อนขวางทุกทางที่มุม
  const moving=GameRandom.shuffle(enemies.filter(e=>!e.node.hidden));
  const targets=new Map();
  function plan(i,allowVacated){
   if(i===moving.length)return true;
   const e=moving[i];
   for(const {dx,dy} of GameRandom.shuffle(directions)){
    const x=e.slot%columns+dx,y=Math.floor(e.slot/columns)+dy;
    const next=y*columns+x;
    if(x<0||x>=columns||!inEnemyZone(e,y)||targets.has(next))continue;
    const occupant=enemyAt(next);
    if(occupant&&(!allowVacated||targets.get(e.slot)===occupant))continue;
    targets.set(next,e);
    if(plan(i+1,allowVacated))return true;
    targets.delete(next);
   }
   return false;
  }
  if(!plan(0,false)&&!plan(0,true))return;
  for(const [next,e] of targets){
   const before=pose(e);
   const dx=next%columns-e.slot%columns;
   if(dx)e.heading=dx;
   e.slot=next;
   e.node.getAnimations().forEach(a=>a.cancel());
   if(!reduced)e.node.animate([{transform:before},{transform:pose(e)}],{duration:stepMs,easing:'ease-in-out'});
  }
 }
 function applyDamage(entered,arrived,afterPickup){
  const contact=[entered,arrived].find(e=>e&&e!==eel);
  const shock=electrified(col,row);
  if(!contact&&!shock)return;
  const loss=Math.min(remaining,(contact?enemyDamage:0)+(shock?eelDamage:0));
  remaining-=loss;
  if(loss)floatAmount('air',-loss,afterPickup);
  if(contact)playAttack(contact.node.id==='diveShark');
  if(shock)playZap();
  const notice=el('enemyHit');
  const labels=[contact?.label,shock&&eel.label].filter(Boolean);
  notice.textContent=`${labels.join(' + ')} −${loss}`;
  clearTimeout(hitNotice);
  hitNotice=setTimeout(()=>notice.textContent='',hitNoticeMs);
 }
 // สุ่มทางสั้นสุดไปหีบสองทางสำหรับขาไปและขากลับ ให้เก็บฟองได้โดยไม่ต้องอ้อม
 function bubbleRoute(){
  const steps=[...Array(chestRow).fill(columns),...Array(Math.abs(chestCol-home)).fill(Math.sign(chestCol-home))];
  let index=home;
  return GameRandom.shuffle(steps).map(step=>index+=step);
 }
 function scatter(){
  home=GameRandom.integer(columns);
  col=home;
  chestCol=GameRandom.integer(columns);
  bubbles.clear();
  treasures.clear();
  const available=GameRandom.shuffle(Array.from(cells.keys()).filter(i=>i>=columns&&i!==chestRow*columns+chestCol));
  // จองช่องแถวล่างสุดก่อนวางฟอง สมบัติ และศัตรูตัวอื่น
  const bottom=available.findIndex(i=>inEnemyZone(eel,Math.floor(i/columns)));
  eel.slot=bottom<0?undefined:available.splice(bottom,1)[0];
  const route=new Set([...bubbleRoute(),...bubbleRoute()]);
  const preferred=available.filter(i=>route.has(i));
  const other=available.filter(i=>!route.has(i));
  for(const i of preferred.concat(other).slice(0,bubbleCount))bubbles.add(i);
  const boundary=(1+Math.floor((rows-1)/2))*columns;
  for(const [depth,ranges] of Object.entries(TreasureDiveConfig.loot)){
   const slots=available.filter(i=>!bubbles.has(i)&&(depth==='shallow'?i<boundary:i>=boundary));
   for(const [id,[low,high]] of Object.entries(ranges)){
    if(!slots.length)break;
    treasures.set(slots.pop(),{id,count:low+GameRandom.integer(high-low+1)});
   }
  }
  placeEnemies(available);
 }
 scatter();
 const params=new URLSearchParams(location.search);
 let mapSession=window.frameElement?.diveSession;
 if(mapSession&&wallet)wallet.coins=mapSession.coins;
 if(!mapSession&&location.protocol==='file:'&&parent!==window&&params.get('mapDive')==='1'){
  const {port1,port2}=new MessageChannel();
  const request=()=>new Promise((resolve,reject)=>{
   port1.onmessage=({data})=>data.ok===false?reject(new Error('Cannot save dive')):resolve(data.wallet);
  });
  const initial=request();
  parent.postMessage('dive-connect','*',[port2]);
  wallet=await initial;
  mapSession={
   finish(cargo){
    const response=request();
    port1.postMessage({type:'finish',cargo});
    return response;
   },
   leave(){port1.postMessage({type:'leave'})}
  };
  el('diveChest').onclick=()=>DiveInventory.open(wallet);
 }
 if(!mapSession&&params.get('advanced')==='1'){
  const back=el('backToMiniGames');
  back.hidden=false;
  params.set('miniGames','1');
  back.onclick=()=>location.replace('../index.html?'+params);
 }
 let outcome;
 async function boardShip(swim){
  if(swim)await swim.finished;
  angle=0;
  tilt.style.transform='scale('+scale+')';
  el('breath').style.visibility='hidden';
  GameSound.diveBoard();
  if(!reduced){
   const timing={duration:TreasureDiveConfig.climbMs};
   const animations=[];
   const rotate=(node,angles)=>animations.push(node.animate(
    angles.map(a=>({transform:'rotate('+a+'deg)',easing:'ease-in-out'})),timing));
   const swimmer=el('swimmer');
   rotate(swimmer,[0,-5,5,-5,5,0]);
   for(const [i,arm] of [...el('arms').children].entries()){
    const leg=el('legs').children[i].firstElementChild;
    const steps=(a,b,end)=>i?[b,a,b,a,b,end]:[a,b,a,b,a,end];
    rotate(arm.firstElementChild,steps(-52,22,55));
    rotate(arm.firstElementChild.lastElementChild.firstElementChild,steps(-54,-137,30));
    rotate(leg,steps(-12,-56,0));
    rotate(leg.lastElementChild.firstElementChild,steps(20,84,0));
   }
   const rise=diver.animate([0,.16,.32,.48,.64,.83,1].map((p,i)=>({
    translate:'0 '+(-p*climbHeight)+'px',scale:String(1-p*.48),
    opacity:i===6?0:1,easing:'ease-in-out'
   })),timing);
   await rise.finished;
   animations.forEach(a=>a.cancel());
  }
  diver.style.visibility='hidden';
 }
 const surfaceOffset=()=>surfaceDepth+row*cellHeight-110*scale;
 async function floatToSurface(swim){
  if(swim)await swim.finished;
  el('breath').style.visibility='hidden';
  const from=angle>180?angle-360:angle;
  angle=col<columns/2?62:-62;
  tilt.style.transform=`rotate(${angle}deg) scale(${scale})`;
  GameSound.fishEntry();
  if(!reduced){
   const duration=TreasureDiveConfig.surfaceMs;
   const depth=surfaceOffset();
   tilt.animate([from,angle].map(a=>({transform:`rotate(${a}deg) scale(${scale})`})),{duration:duration*.4,easing:'ease-in-out'});
   await entryPose.animate([0,.12,.5,.9,1.04,1].map((p,i)=>({
    translate:(i===0||i===5?0:Math.sin(i*2)*8)+'px '+(-depth*p)+'px'
   })),{duration,easing:'ease-in-out'}).finished;
  }
  entryPose.style.translate='0 '+(-surfaceOffset())+'px';
  el('swimmer').getAnimations({subtree:true}).forEach(a=>a.pause());
 }
 async function finish(result,animation){
  outcome=result;
  let next=result;
  try{
   if(mapSession){
    if(!animation)phase='saving';
    const saved=await mapSession.finish(result==='won'?cargo:null);
    if(saved)wallet=saved;
   }else if(result==='won')wallet=DiveInventory.deposit(cargo);
  }catch{next='retry'}
  if(animation)await animation;
  phase=next;
  render();
 }
 const lowAir=()=>remaining<=DiveRoundConfig.lowOxygen;
 el('supply').max=capacity;
 function render(){
  if(phase==='ready'||phase==='jumping'){
   standOnDeck();
   entryPose.style.translate='0 '+(-deckHeight)+'px';
   entryPose.style.scale='.52';
  }
  if(phase==='lost'||phase==='empty'||(phase==='retry'&&outcome!=='won')){
   entryPose.style.translate='0 '+(-surfaceOffset())+'px';
  }
  diver.style.transform=position(col,row);
  tilt.style.transform=`rotate(${angle}deg) scale(${scale})`;
  const finished=phase!=='ready'&&phase!=='search'&&phase!=='carrying';
  for(const e of enemies){
   if(e.node.hidden)continue;
   e.node.style.transform=pose(e);
   if(e.node.id==='diveShark')e.node.firstElementChild.style.transform=`scaleX(${-e.heading})`;
   e.node.classList.toggle('shared',e.slot===row*columns+col||bubbles.has(e.slot)||
    treasures.has(e.slot)||(!cargo.coins&&e.slot===chestRow*columns+chestCol));
  }
  el('prize').style.display=cargo.coins?'none':'';
  el('total').textContent=wallet?CurrencyManager.get('coin',wallet):'–';
  const mission=el('mission');
  mission.textContent={
   ready:'',
   jumping:'กำลังกระโดดลงน้ำ…',
   splashing:'กำลังกระโดดลงน้ำ…',
   climbing:'กำลังปีนขึ้นเรือ…',
   saving:'กำลังบันทึกผล…',
   search:'เก็บสมบัติแล้วกลับเรือ',
   carrying:'กำลังถือ • กลับเรือเพื่อรับ',
   won:'เข้าคลังแล้ว',
   retry:'บันทึกผลไม่ได้ ลองอีกครั้ง',
   surfacing:'ออกซิเจนหมด กำลังลอยขึ้น…',
   lost:'สมบัติที่เสียไป',
   empty:'ออกซิเจนหมด'
  }[phase];
  if(phase==='carrying'||phase==='won'||phase==='lost'||(phase==='retry'&&outcome==='won')){
   const items=document.createElement('span');
   items.className='haul';
   items.setAttribute('aria-label',DiveInventory.summary(cargo));
   for(const [id,n] of Object.entries(cargo)){
    if(n)items.insertAdjacentHTML('beforeend',`<span>${DiveInventory.icon(id)}×${n}</span>`);
   }
   mission.append(items);
  }
  el('oxygen').textContent=`ออกซิเจน ${remaining} / ${capacity}`;
  el('supply').value=remaining;
  el('supply').classList.toggle('lowAir',lowAir());
  el('restart').hidden=!finished||phase==='saving'||phase==='climbing'||phase==='jumping'||phase==='splashing'||phase==='surfacing';
  el('restart').textContent=phase==='retry'?'ลองบันทึกอีกครั้ง':mapSession?'กลับแผนที่':'เริ่มใหม่';
  cells.forEach((cell,i)=>{
   const x=i%columns,y=Math.floor(i/columns);
   const dir=directions.find(d=>col+d.dx===x&&row+d.dy===y);
   const chest=!cargo.coins&&x===chestCol&&y===chestRow;
   const boat=phase==='carrying'&&x===home&&y===0;
   const bubble=bubbles.has(i);
   const treasure=treasures.get(i);
   const danger=enemyAt(i);
   const charged=electrified(x,y);
   cell.classList.toggle('electric',charged);
   cell.querySelector('.loot')?.remove();
   if(treasure)cell.insertAdjacentHTML('beforeend',`<span class="loot">${DiveInventory.icon(treasure.id)}<b>${treasure.count}</b></span>`);
   if(bubble)cell.dataset.air='+'+bubbleOxygen;
   else delete cell.dataset.air;
   cell.classList.toggle('destination',chest||boat);
   cell.disabled=phase==='ready'||finished||!dir;
   cell.firstChild.style.display=cell.disabled||chest||bubble||treasure||danger?'none':'block';
   const item=treasure?` เก็บ${DiveInventory.labels[treasure.id]} ${treasure.count}`:bubble?` เติมออกซิเจน ${bubbleOxygen} หน่วย`:chest?' เก็บหีบ':boat?' กลับเรือ':'';
   const warning=danger===eel?' ปลาไหลไฟฟ้า':danger?` ${danger.label} เสียออกซิเจน ${enemyDamage} หน่วย`:'';
   cell.setAttribute('aria-label',(dir?'ว่าย'+dir.label:'แถว '+(y+1)+' ช่อง '+(x+1))+item+warning+(charged?` ไฟฟ้า −${eelDamage}`:''));
   if(dir)cell.firstChild.style.transform='rotate('+dir.angle+'deg)';
  });
 }
 function move(dx,dy){
  const dir=directions.find(d=>d.dx===dx&&d.dy===dy);
  if(phase!=='search'&&phase!=='carrying')return;
  if(!dir||remaining<stepCost||col+dx<0||col+dx>=columns||row+dy<0||row+dy>=rows)return;
  stopEffects();
  const before=getComputedStyle(diver).transform;
  diver.getAnimations().forEach(a=>a.cancel());
  col+=dx;
  row+=dy;
  remaining-=stepCost;
  const bubble=bubbles.delete(row*columns+col);
  if(bubble){
   const gained=Math.min(capacity-remaining,bubbleOxygen);
   remaining+=gained;
   floatAmount('air',gained);
  }
  angle=dir.angle;
  const index=row*columns+col;
  const treasure=treasures.get(index);
  if(treasure){
   cargo[treasure.id]+=treasure.count;
   floatAmount(treasure.id,treasure.count);
   treasures.delete(index);
   phase='carrying';
  }
  const chest=!cargo.coins&&col===chestCol&&row===chestRow;
  if(chest){
   const [low,high]=chestCoins;
   CurrencyManager.add('coin',low+GameRandom.integer(high-low+1),cargo);
   floatAmount('coins',cargo.coins);
   phase='carrying';
  }
  const entered=enemyAt(index);
  swimEnemies();
  applyDamage(entered,enemyAt(index),bubble||treasure||chest);
  // หลังหักค่าว่ายกลับช่องเรือ ต้องมีออกซิเจนเหลือจึงนำของเข้าคลังได้
  if(lowAir())GameSound.answer(false,true);
  const boarding=phase==='carrying'&&col===home&&row===0&&remaining>0;
  const exhausted=remaining<stepCost;
  const loss=phase==='carrying'?'lost':'empty';
  if(boarding)phase='climbing';
  else if(exhausted)phase='surfacing';
  render();
  const swim=!reduced&&diver.animate([{transform:before},{transform:position(col,row)}],{duration:stepMs,easing:'ease-in-out'});
  if(boarding)finish('won',boardShip(swim));
  else if(exhausted)finish(loss,floatToSurface(swim));
 }
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]'))return;
  const dir=directions.find(d=>d.key===e.key);
  if(!dir)return;
  e.preventDefault();
  if(!e.repeat)move(dir.dx,dir.dy);
 });
 el('restart').onclick=()=>{
  if(phase==='retry'){finish(outcome);return}
  if(mapSession){mapSession.leave();return}
  diver.getAnimations().forEach(a=>a.cancel());
  el('swimmer').getAnimations({subtree:true}).forEach(a=>{if(a.playState==='paused')a.play()});
  diver.style.visibility='';
  el('breath').style.visibility='';
  row=0;
  angle=180;
  remaining=initialOxygen;
  cargo=DiveInventory.empty();
  scatter();
  layout();
  startRound();
 };
 layout();
 addEventListener('resize',layout);
 const waitForImage=image=>new Promise((resolve,reject)=>{
  if(typeof image.decode==='function'){
   image.decode().then(resolve,reject);
   return;
  }
  const href=image.getAttribute('href')||image.href?.baseVal;
  if(!href){
   image.addEventListener('load',resolve,{once:true});
   image.addEventListener('error',reject,{once:true});
   return;
  }
  // Safari iPadOS 15 ไม่มี SVGImageElement.decode จึงรอผ่าน Image แทน
  const loader=new Image();
  loader.addEventListener('load',resolve,{once:true});
  loader.addEventListener('error',reject,{once:true});
  loader.src=href;
 });
 await Promise.all([loadingVisible,chestReady,...Array.from(document.querySelectorAll('#boat image,#portrait image'),waitForImage)]);
 return startRound;
}
