const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const files=['core/random.js','minigames/dragon-maze/config.js','minigames/dragon-maze/maze.js'];
const source=files.map(file=>fs.readFileSync('outputs/paper-craft/'+file,'utf8')).join('\n');
const {DragonMaze:maze,DragonMazeConfig:config,GameRandom:random}=
 vm.compileFunction(source+'\nreturn {DragonMaze,DragonMazeConfig,GameRandom}')();
const {x,y,n}=maze;
assert.equal(n,10);
const lengths=new Set(),positions=new Set(); let previous,previousStart;const starts=new Set();
let count=0;
for(let seed=0;seed<1000;seed++){
 random.reset(seed);
 // Advance the seeded generator so consecutive seeds cover the full range of lengths.
 random.next();
 const {graph,keyCell,sealed,exit,start,side}=maze.generate(previous,previousStart);
 assert.notEqual(exit,previous);
 assert.notEqual(start,previousStart);
 previousStart=start;
 starts.add(start);
 assert.equal(side,y(exit)===0?'top':y(exit)===n-1?'bottom':x(exit)===0?'left':x(exit)===n-1?'right':null);
 const column=side==='top'||side==='bottom'?x(exit):y(exit);
 assert.ok(column>=config.chestMargin&&column<n-config.chestMargin);
 positions.add(exit);
 previous=exit;
 assert.equal(sealed.size,config.sealed);
 assert.equal(graph[keyCell].length,3);
 assert.equal(graph[exit].length,1);
 assert.ok(graph.filter((edges,i)=>edges.length===1&&i!==start&&i!==exit).length>=config.deadEnds);
 const parent=new Map([[keyCell,null]]);
 const queue=[keyCell];
 for(const i of queue){
  assert.ok(!sealed.has(i));
  for(const j of graph[i]){
   assert.equal(Math.abs(x(i)-x(j))+Math.abs(y(i)-y(j)),1);
   assert.ok(graph[j].includes(i));
   if(j===parent.get(i))continue;
   assert.ok(!parent.has(j),'branches rejoin, seed '+seed);
   parent.set(j,i);
   queue.push(j);
  }
 }
 assert.equal(parent.size+sealed.size,graph.length);
 function route(root){
  const path=[];
  for(let i=root;i!==null;i=parent.get(i))path.push(i);
  return path;
 }
 const approach=route(start),walk=route(exit);
 assert.notEqual(approach.at(-2),walk.at(-2));
 assert.ok(approach.length-1>=config.approach);
 assert.ok(approach.slice(0,-1).filter(i=>graph[i].length>=3).length>=config.forks);
 const distance=walk.length-1;
 lengths.add(distance);
 assert.ok(distance>=25&&distance<=30);
 const direct=Math.abs(x(exit)-x(keyCell))+Math.abs(y(exit)-y(keyCell));
 assert.ok(distance-direct>=10);
 const dirs=walk.slice(1).map((v,i)=>v-walk[i]);
 assert.ok(dirs.filter((d,i)=>i>0&&d!==dirs[i-1]).length>=7);
 const main=new Set([...walk,...approach]);
 function checkDeadEnd(prev,i,steps,turns,trap){
  const next=graph[i].filter(j=>j!==prev);
  if(!next.length){
   assert.ok(steps>=10&&turns>=2,'invalid decoy, seed '+seed);

   if(trap){
    assert.ok(steps>=15);
    assert.equal(Math.abs(x(i)-x(exit))+Math.abs(y(i)-y(exit)),1);
    assert.ok(!graph[i].includes(exit));
   }
   count++;
   return steps;
  }
  return Math.min(...next.map(j=>checkDeadEnd(i,j,steps+1,turns+Number(j-i!==i-prev),trap)));
 }
 const lengthsByFork=[];
 for(const i of walk.slice(1)){
  const branches=graph[i].filter(j=>!main.has(j));
  for(const j of branches){
   const shortest=checkDeadEnd(i,j,1,0,i===keyCell);
   if(i!==keyCell)lengthsByFork.push(shortest);
  }
 }
 lengthsByFork.sort((a,b)=>a-b);
 assert.equal(lengthsByFork.length,2);
 assert.ok(lengthsByFork[0]>=10&&lengthsByFork[1]>=12,'distance from fork, seed '+seed);
}
assert.equal(positions.size,4*(n-2*config.chestMargin));
assert.ok(starts.size>1);
assert.equal(lengths.size,6);
console.log('PASS 1000 single-chest mazes, 32 positions, '+starts.size+' starts, 25-30 steps, 1000 adjacent traps, '+count+' decoy endings');
