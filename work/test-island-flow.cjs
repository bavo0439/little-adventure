const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('outputs/paper-craft/'+f,'utf8');
const html=read('index.html');
// Run the game in normal mode without a browser or persistent storage.
const ctx=vm.createContext({
 assert,URLSearchParams,location:{search:''},
 document:{getElementById:()=>null,querySelectorAll:()=>[]},
 addEventListener(){}
});
ctx.window=ctx;
for(const [,file,src] of html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)){
 const code=file?read(file):src;new vm.Script(code);
 if(file && !/(buttons|elements|dialog|map-input|compass|spyglass|dive-spot|jumping-fish|fishing|main)\.js$/.test(file)) vm.runInContext(code,ctx,{filename:file});
}
vm.runInContext(`
function init(){state.navigation={north:2};IslandFlow.init(state)}
function cancelAnimationFrame(){}
let walking;
function voyage(){
 const v=fresh();v.navigation={north:Math.floor(Math.random()*4)};v.crew={round:1};
 IslandFlow.init(v);return v
}
assert.equal(Object.keys(fauna).length,30);
for(const id of Object.keys(fauna)){
 const svg=animalClueArt(id);
 assert(svg.includes('petEyes')&&!/NaN|undefined/.test(svg));
 assert(animalGroups.some(([,group])=>group.includes(id)));
}
for(const species of [['rabbit','tiger','bear','chick'],['deer','mouse','monkey','frog']]){
 const legacy=voyage();legacy.species=species;
 updateIslandAnimals(legacy);IslandFlow.init(legacy);
 assert.equal(new Set(legacy.species).size,4);
 legacy.species.forEach((id,i)=>assert(fauna[id].includes(legacy.riddles[i])));
 assert.equal(legacy.routes.length,5)
}
const kinds=new Set();
for(const [mode,count] of [['easy',3],['normal',4],['hard',4]]){
 for(let run=0;run<100;run++){
   const s=fresh(mode);
   assert.equal(skullIndex(s),count);
   assert.equal(s.species.length,count);
   assert.equal(new Set(s.order).size,count);
   Object.assign(s,PirateNavigation.generate({width:W,height:H,islands:s.islands,safe:()=>true,clearLine:()=>true}));
   assert(s.navigation.reference<count);
   IslandFlow.init(s);
   for(const i of s.order){
     assert(i<count);
     assert(!hasDragonSword(s));
     s.islands[i].count=0;
     for(let j=0;j<5;j++)IslandFlow.submit(s,i,true,true);
     assert.equal(hasDragonSword(s),s.n===count-1);
     assert(IslandFlow.depart(s,i))
   }
   assert.equal(s.routes[s.n].kind,'final');
   assert.equal(s.coins,count*2)
 }
}
console.log('300 voyages: difficulty-specific routes, barrel references and last sword OK')
const seenAnimals=new Set();
for(let north=0;north<4;north++){
 for(const [x,y,clear] of [[100,0,true],[0,-200,false],[100,-100,false],[-100,-100,false]]){
  const s=voyage();
  s.order=[0,1,2,3];s.navigation.north=north;
  s.islands=[{x:0,y:0},{x:0,y:-100},{x,y},{x:0,y:100}];
  const random=GameRandom.next;GameRandom.next=()=>0;delete s.routes;IslandFlow.init(s);GameRandom.next=random;
  assert.equal(s.routes[1].kind==='direction',clear);
  if(clear)assert(s.routes[1].text.includes(['เหนือ','ตะวันตก','ใต้','ตะวันออก'][north]))
 }
}

for(let j=0;j<1000;j++){
 state=voyage();
 state.species.forEach(id=>seenAnimals.add(id));
 assert.equal(new Set(state.species.map(id=>islandClasses.findIndex(([,ids])=>ids.includes(id)))).size,4);
 for(let stage=0;stage<4;stage++){
  const i=state.order[stage],o=state.islands[i];o.count=0;
  const route=state.routes[stage];
  kinds.add(route.kind);
  VoyageClues.issue(state)
  const clue=VoyageClues.read(state,stage)
  assert.equal(state.skyClues.length,stage+1)
  assert.equal(new Set(state.skyClues.slice(1)).size,stage)
  assert.equal(clue.key,state.skyClues[stage])
  assert.equal(clue.lines.length,stage?4:2)
  assert(clue.lines[0].startsWith('คำใบ้ของเจ้าคือ '))
  assert(clue.lines.at(-1).endsWith(route.text))
  const answers=VoyageClues.riddle(state).slice(3)
  assert.equal(new Set(answers).size,4)
  if(stage)assert(['north','south','sunrise','sunset'].includes(clue.key))
  else assert.equal(answers[0],{sun:'สว่างที่สุดตอนกลางวัน',moon:'สว่างที่สุดตอนกลางคืน',north:'อยู่ทางทิศเหนือ',south:'อยู่ทางทิศใต้'}[clue.key])
  if(route.kind==='group'){
   const [,group,excluded=[]]=animalGroups.find(([name])=>route.text==='เกาะที่มี'+name);assert(!state.species.some(id=>excluded.includes(id)));
   assert.deepEqual(state.species.filter(id=>group.includes(id)),[state.species[i]])
  }
  if(route.kind==='direction'){
   const from=state.islands[state.order[stage-1]];
   const turn=Math.round(Math.atan2(o.x-from.x,from.y-o.y)*2/Math.PI);
   assert(route.text.includes('ทิศ'+['เหนือ','ตะวันออก','ใต้','ตะวันตก'][(turn-state.navigation.north+8)%4]))
  }
  assert(!IslandFlow.depart(state,i));
  for(let k=0;k<5;k++){
   const r=IslandFlow.submit(state,i,true,true);
   assert.equal(r.opened,k===4);
   assert.equal(state.n,stage);
  }
  assert.equal(state.coins,(stage+1)*2);assert.equal(hasDragonSword(state),stage===3);
  assert(!IslandFlow.submit(state,i,true,true));
  assert(IslandFlow.depart(state,i));
  assert(!IslandFlow.depart(state,i));
  assert.equal(state.n,stage+1);
  const snapshot=JSON.stringify(state);state=JSON.parse(snapshot);IslandFlow.init(state);assert.equal(JSON.stringify(state),snapshot)
 }
 assert.equal(state.routes[4].text,'สมบัติล้ำค่าซ่อนอยู่ที่เกาะกะโหลก');
 assert(hasDragonSword(state));state.compasses=7;restart();assert.equal(state.compasses,7);assert(!hasDragonSword(state));assert.equal(state.coins,8);assert.equal(state.life,5);assert.equal(state.n,0);
}
assert.deepEqual([...kinds].sort(),['direction','group']);assert.equal(seenAnimals.size,30);
for(const [mode,max] of [['easy',5],['normal',5],['hard',3]]){
 restart(mode);
 assert.equal(state.life,max);
 restart();
 assert.equal(state.difficulty,mode);
 for(let life=1;life<=max;life++)for(const ok of [true,false]){
   const s=fresh(mode),i=s.order[0];
   s.coins=0;s.life=life;s.islands[i].count=4;
   const r=IslandFlow.submit(s,i,true,ok);
   const after=life-Number(!ok);
   const heal=mode==='easy'&&after>0&&after<max;
   assert.equal(r.healed,heal);
   assert.equal(s.life,after+Number(heal));
   assert.equal(s.coins,after>0?(ok?2:1):0);
   assert(!IslandFlow.submit(s,i,true,true));
   assert.equal(s.life,after+Number(heal));
 }
}
console.log('Difficulty, restart, heart caps and chest recovery passed');
for(const [answer,mark] of [[false,false],[true,false],[false,true],[true,true]]){
 for(const life of [1,2,3]){
  state=voyage();state.life=life;
  const i=state.order[0];state.islands[i].count=4;
  const result=IslandFlow.submit(state,i,answer,mark);
  assert.equal(state.life,life-Number(!(answer&&mark)));
  assert.equal(result.opened,state.life>0);
  assert.equal(state.coins,result.opened?(answer&&mark?2:1):0);
  assert.equal(result.lost,state.life===0)
 }
}
`,ctx);
vm.runInContext(`
for(const error of ['mark','answer','both','none']){
 for(let missed=0;missed<5;missed++){
   let s=voyage(),i=s.order[0],result;
   s.islands[i].count=0;
   for(let j=0;j<5;j++){
     const wrong=j===missed&&error!=='none';
     result=IslandFlow.submit(s,i,!wrong||error==='mark',!wrong||error==='answer');
     s=JSON.parse(JSON.stringify(s))
   }
   assert(result.opened);
   assert.equal(result.coinEarned,true);
   assert.equal(s.coins,error==='none'?2:1);
   assert.equal(s.islands[i].correctCount,error==='none'?5:4);
   assert(IslandFlow.depart(s,i))
 }
}
`,ctx);
console.log('1000 voyages with 4000 chests, 12 last-answer cases passed');

vm.runInContext(`
let shown,seenAt,prompt,said,awardCalls=0,plays=0,question,feedback,ended;
nodes.push(...Array.from({length:5},()=>({querySelector:()=>({classList:{add(){}}})})));
const kid={remove(){}},ship={style:{}},gate={open:true,replaceChildren(){},classList:{add(){}},insertAdjacentHTML(){},querySelector:()=>({})};
const lives={children:Array.from({length:5},()=>({classList:{add(){}}}))};
let fights=0;
const battle={querySelector(){return null},showModal(){fights++},close(){this.onclose()}};
battle.querySelector=q=>q==='.battleBeast svg'?null:{};
function labelAction(){}
function pausePlay(){}
function $(id){return id==='battle'?battle:id==='stride'?kid:id==='coinGift'?coinDialog:id==='swordGift'?giftDialog:id==='lives'?lives:{style:{},querySelector(){return {}},showModal(){ended=true}}}
function box(msg,actions){prompt=actions}
guardian=id=>{seenAt=id}
function block(){return {setAttribute(){}}}
function button(parent,label,fn){if(parent===coinDialog&&label==='เก็บไว้')parent.collect=fn;const b={disabled:false};if(label==='เปิดหีบ')prompt=[[label,()=>{assert(!b.disabled);fn()}]];return b}
save=()=>{}
function hint(){}
function camera(){}
function speakLines(lines,pause,fairy,done){said=lines;done?.()}
function markName(m){return m==='◯'?'วงกลม':'กากบาท'}
function award(){awardCalls++;return ''}
function record(){}
function present(q,l,cb,mark){question=cb;assert.equal(mark,state.symbols[state.n])}
function feedbackCard(msg,actions){feedback=actions[0][1]}
// Let scheduleCue register its timer ID before any chest callbacks run.
const timers=new Set();
function setTimeout(cb,delay=0){
 const timer={cb,delay};
 timers.add(timer);
 return timer
}
function clearTimeout(timer){timers.delete(timer)}
function flushTimers(){
 while(timers.size){
  const timer=[...timers].sort((a,b)=>a.delay-b.delay)[0];
  timers.delete(timer);
  timer.cb()
 }
}
let gifts=0,coinsShown=0,coinSounds=0,flameSounds=0;GameSound.coin=()=>coinSounds++;GameSound.flame=()=>flameSounds++;
const coinDialog={append(title){assert.equal(title.textContent,'พบเหรียญทองจากหีบสมบัติ')},querySelector(){return {classList:{add(){}}}},showModal(){coinsShown++;assert.equal(gifts,0);this.collect()},close(){this.onclose()}};
const giftDialog={replaceChildren(){},append(){},showModal(){gifts++}};
document.createElement=()=>({append(){}});
gate.prepend=coinDialog.prepend=()=>{};
function speak(){}
function hush(){}
let openedMaps=0,celebrations=0;
const originalTreasureArt={setMap:TreasureArt.setMap,celebrate:TreasureArt.celebrate};
TreasureArt.setMap=(slot,open)=>{assert(slot&&open);openedMaps++};
TreasureArt.celebrate=target=>{assert.equal(target,gate);celebrations++};
ChestSound.play=()=>plays++;
state=voyage();state.ready=true;state.teacher=[2,3,0,1];state.symbols=['◯','✕','◯','✕'];
for(let n=0;n<4;n++){
 const i=state.order[n],o=state.islands[i];
 land={i};state.ashore=i;o.visited=true;o.questions=Array(5).fill({});
 chestRun();prompt[0][1]();
 for(let k=0;k<5;k++){
  question(true,'answer',true,true);
  flushTimers();
  if(k<4)feedback()
 }
 assert.equal(plays,n+1);assert.equal(state.coins,(n+1)*2);assert.equal(state.n,n);
 board();assert.equal(land,null);assert.equal(seenAt,state.teacher[i]);
 const spoken=JSON.stringify(said);assert.equal(said.length,n===3?1:4);
 state.ready=false;seenAt=null;enter(i);
 assert.equal(JSON.stringify(said),spoken);assert.equal(land,null);assert.equal(state.ready,true);
 assert.equal(seenAt,state.teacher[i]);assert.equal(state.coins,(n+1)*2);
}
assert.equal(openedMaps,4);assert.equal(celebrations,4);assert.equal(coinsShown,4);assert.equal(coinSounds,4);assert.equal(awardCalls,20);assert.equal(gifts,1);
state=voyage();state.life=1;state.symbols=['◯'];land={i:state.order[0]};
const last=state.islands[land.i];last.questions=Array(5).fill({});last.count=4;
chestRun();prompt[0][1]();question(false,'answer',true,false);feedback();
assert(ended);assert.equal(state.life,0);assert(!last.open);assert.equal(state.coins,0)
Object.assign(TreasureArt,originalTreasureArt);
`,ctx);
console.log('Guardian replay, departure, no duplicate coins, last heart OK');


vm.runInContext(`
let steps=0;FireFight.start=()=>{battle.onclose=()=>{}};
function at(){}
function walk(x,y){steps++;assert.equal(x,-333);assert.equal(y,159)}
kid.classList={toggle(){}};
kid.removeAttribute=()=>{};nodes[4].append=()=>{};
state=voyage();land=null;prompt=null;
let levelMenus=0;
function chooseLevel(){levelMenus++}

enter(4);assert.equal(land,null);assert.equal(prompt[0][0],'กลับเรือ');
assert.equal(state.life,5);prompt[1][1]();flushTimers();
assert.equal(state.life,0);assert.equal(land,null);assert.equal(levelMenus,1);assert.equal(flameSounds,1);
state=voyage();state.n=3;state.life=1;state.islands[state.order[3]].count=4;
assert(IslandFlow.submit(state,state.order[3],false,true).lost);assert(!hasDragonSword(state));
state=voyage();state.n=3;state.life=2;state.islands[state.order[3]].count=4;
assert(IslandFlow.submit(state,state.order[3],true,false).sword);assert.equal(state.life,1);
IslandFlow.depart(state,state.order[3]);state=JSON.parse(JSON.stringify(state));IslandFlow.init(state);
assert(hasDragonSword(state));
for(let i=0;i<2;i++){
 enter(4);assert.equal(land,null);prompt[1][1]();flushTimers();assert.equal(state.ashore,4);assert.equal(land.i,4);
 assert.equal(fights,i);assert(BossScene.firstMove());flushTimers();assert.equal(fights,i+1);
 battle.close();assert(!BossScene.firstMove());
 prompt=null;enter(4);assert.equal(prompt,null);
 board();assert.equal(land,null)
}
assert.equal(steps,4);
let scene='',dockArt='';
const dock={setAttribute(){},insertAdjacentHTML(_,s){dockArt=s}};
document.createElementNS=()=>({style:{},setAttribute(){},append(){}});
// Drawing the island includes unopened bonus chests, unlike the reward sequence.
const bonusStates=[];
TreasureArt.setMap=(slot,open)=>{assert.equal(slot.style.cursor,'pointer');bonusStates.push(open)};
BigIsland.draw({querySelectorAll:()=>[],querySelector:()=>dock,replaceChildren(){},append(){},insertAdjacentHTML(_,s){scene=s}},state.islands[4],['cave','mountain','waterfall']);
TreasureArt.setMap=originalTreasureArt.setMap;
assert.deepEqual(bonusStates,[false,false,false]);
assert(scene.includes('translate(20 -183) scale(1.4)'));
assert.equal(dockArt.split('class="dragonHead"').length-1,3);
assert(dockArt.includes('translate(-123 0)'));
const standing={};
BigIsland.showDefeat({querySelector:()=>standing});
assert.equal(standing.outerHTML.split('class="defeatedEye"').length-1,3);
assert(standing.outerHTML.includes(DragonArt.blade));
assert(standing.outerHTML.includes('id="dockBossRed"'));
assert(!standing.outerHTML.includes('url(#boss'));
`,ctx);
console.log('Skull mountain scale, three heads, first landing and return OK');

