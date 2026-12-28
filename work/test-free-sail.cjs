const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const ctx=vm.createContext({assert,location:{search:'?demo=1'},URLSearchParams});
for(const f of ['core/config','navigation/config','battle/config','gameplay/voyage-config','gameplay/free-sail','battle/boss-scene','battle/dragon-flow','core/currency-manager','gameplay/direction-engine','gameplay/voyage-clues','gameplay/island-flow','gameplay/monster-flow','gameplay/chest-flow','gameplay/clue-flow'])vm.runInContext(fs.readFileSync('outputs/paper-craft/'+f+'.js','utf8'),ctx);
vm.runInContext(`
assert(FreeSail.active);
let state,land,px,py,gifts,stars;
const nodes=Array.from({length:5},()=>({append(){},querySelector(){return {classList:{add(){}}}}}));
const kid={classList:{toggle(){}},removeAttribute(){},remove(){}},ship={style:{}},Archipelago={pier:()=>({foot:{x:1,y:2},end:{x:3,y:4}})};
function save(){} function hint(){} function walk(){} function camera(){} function at(){}
function labelAction(){}
function $(){return {style:{},querySelector(){return {}}}}
function showCoinGift(sword){assert.equal(++coinsShown,state.coins);if(sword)gifts++}
let coinsShown;function setTimeout(fn){fn()}
function award(){stars++}
const ChestSound={play(){}},gate={insertAdjacentHTML(){},close(){}},TreasureArt={setMap(slot,open){assert(open)},celebrate(){}};
function box(message){assert(message.includes('หีบ'))}
for(let start=0;start<4;start++){
 state={islands:Array.from({length:5},()=>({})),coins:0};coinsShown=gifts=stars=0;
 assert(!hasDragonSword(state));
 enter(4);assert.equal(land.i,4);board();
 for(let k=0;k<4;k++){
  const i=(start+k)%4;
  enter(i);assert.equal(land.i,i);chestRun();chestRun();board();
  state=JSON.parse(JSON.stringify(state));
  assert(hasDragonSword(state));assert.equal(gifts,1);assert.equal(stars,0);assert.equal(state.coins,k+1);assert.equal(coinsShown,k+1);
  enter(i);board()
 }
 enter(4);board()
}
`,ctx);
console.log('Demo: all four first-chest choices, sword on reload, repeat visits and free dragon access passed');
