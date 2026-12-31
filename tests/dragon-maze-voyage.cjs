const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');

// Isolated in-memory voyage. No game save or browser storage is accessed.
function element(){
 return {
  style:{},dataset:{},classList:{toggle(){}},setAttribute(){},getAttribute(){return ''},
  querySelector(){return this},querySelectorAll(){return [this]},append(){},replaceChildren(...items){this.items=items},
  showModal(){this.open=true},close(){this.open=false},remove(){},setPointerCapture(){},
  getBoundingClientRect(){return {left:0,top:0,width:1000,height:1000}}
 };
}
function setup(){
 const ui={},get=id=>ui[id]??=element();
 const ctx={
  state:{dragonHP:0,islands:[{}],coins:20,crew:{food:5}},land:{i:0},
  nodes:[{contains:()=>true}],skullIndex:()=>0,$:get,
  GameSound:{result(){}},TreasureArt:{setMap(){}},LittleHero:{armed:()=>''},
  Image:class{async decode(){}},window:{},
  document:{getElementById:get,createElement(tag){
   const node=element();
   if(tag==='iframe')ctx.window.frameElement=node;
   return node;
  },body:element()},
  save(){ctx.snapshot=structuredClone(ctx.state)},pausePlay(){ctx.save()}
 };
 const files=['core/random','core/currency-manager','gameplay/voyage-config','gameplay/chest-flow',
  'minigames/dragon-maze/config','minigames/dragon-maze/maze','minigames/dragon-maze/game'];
 vm.runInNewContext(files.map(f=>fs.readFileSync('outputs/paper-craft/'+f+'.js','utf8')).join('\n')+'\nGameRandom.reset(42)',ctx);
 return ctx;
}
async function begin(ctx){
 const play=await ctx.prepareDragonMaze();
 assert.equal(ctx.$('backToMiniGames').hidden,true);
 assert.equal(ctx.$('status').textContent,ctx.window.frameElement.skullMaze.name);
 play();
 return ctx.window.frameElement.skullMaze;
}
function paths({graph,start,exit,keyCell}){
 const queue=[[start]];
 for(const p of queue){
  for(const j of graph[p.at(-1)])if(!p.includes(j))queue.push([...p,j]);
 }
 return {
  win:queue.find(p=>p.at(-1)===exit),
  fail:queue.find(p=>p.includes(keyCell)&&p.at(-1)!==exit&&graph[p.at(-1)].length===1)
 };
}
function drag(ctx,path){
 const board=ctx.$('board');
 path.forEach((cell,i)=>{
  const event={button:0,pointerId:1,clientX:cell%10*100+50,clientY:Math.floor(cell/10)*100+50};
  if(i===0)board.onpointerdown(event);
  else board.onpointermove(event);
 });
 board.onpointerup({pointerId:1});
}
async function verify(index,win){
 const ctx=setup();
 ctx.state.dragonHP=1;
 ctx.openSkullBonus(index,{});
 assert.equal(ctx.window.frameElement,undefined);
 ctx.state.dragonHP=0;
 ctx.openSkullBonus(index,{});
 const first=ctx.window.frameElement;
 ctx.openSkullBonus((index+1)%3,{});
 assert.equal(ctx.window.frameElement,first);
 const session=await begin(ctx);
 const {win:correct,fail}=paths(session.progress.board);
 assert.equal(ctx.snapshot.coins,20);
 assert.equal(ctx.snapshot.crew.food,5);
 drag(ctx,fail);
 ctx.$('action').onclick();
 assert.equal(session.progress.retries,0);
 const attempt=win?correct:fail;
 drag(ctx,attempt.slice(0,3));
 // Resume from the persisted choice, board, path and remaining retry count.
 const restored=setup();
 restored.state=ctx.snapshot;
 const prize=restored.state.islands[0].bonuses[index];
 restored.playSkullMaze(prize);
 const resumed=await begin(restored);
 assert.equal(resumed.progress.retries,0);
 assert.equal(resumed.progress.path.length,3);
 drag(restored,attempt.slice(2));
 if(!win)restored.$('action').onclick();
 resumed.finish(true);
 const final=restored.snapshot;
 assert.equal(final.islands[0].bonuses[index].missed,!win);
 assert.equal(final.coins,20+(win?prize.coin:0));
 assert.equal(final.crew.food,5+(win?prize.food:0));
 assert.equal(restored.$('end').open,true);
}
(async()=>{
 for(let i=0;i<3;i++)for(const win of [true,false])await verify(i,win);
 console.log('PASS skull maze: 3 choices, retry, resume, victory, no-reward exit, duplicate completion');
})().catch(e=>{console.error(e);process.exitCode=1});
