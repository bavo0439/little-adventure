const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('outputs/paper-craft/'+f,'utf8');
const html=read('navigation/map-input.js');
const ctx=vm.createContext({assert,location:{search:'?demo=1&boss=1'},URLSearchParams});
for(const f of ['core/config.js','gameplay/free-sail.js','art/dragon-reward.js','art/fallen-dragon.js','art/battle-dragon.js','battle/boss-scene.js'])vm.runInContext(read(f),ctx);
vm.runInContext(`
const state={islands:Array(5)},FireFight={start(){}};const nodes=[{},{},{},{},{}],land={i:4,x:0,y:0,s:1,unit:1},tap=true;
const sea={getScreenCTM:()=>({inverse(){}})};
class DOMPoint{matrixTransform(){return {x:20,y:40}}}
let armed=false,shown=0,walked=0,exits=0;
const kid={classList:{toggle(k,v){armed=v}}},dragon={};
const view={querySelector(q){return q==='.battleBeast'?dragon:null},showModal(){shown++}};
function $(id){return id==='battle'?view:{removeAttribute(){},isPointInFill(){return true}}}
function hint(){}function pausePlay(){}function hush(){}function labelAction(){}
function returnToShip(){exits++}
function walk(){walked++}function walkTrailTo(){walked++}
function click(kind){sea.onclick({target:{closest(q){
 if(q==='[data-idx]')return nodes[land.i];
 if(q==='[data-place]'&&kind==='site')return {dataset:{place:1}};
 if(q==='#ship,.dock'&&kind==='dock')return true;
}}})}
`,ctx);
vm.runInContext(html.slice(html.indexOf('sea.onclick=e=>'),html.length),ctx);
vm.runInContext(`
assert(BossScene.preview);
BossScene.enterIsland(4);assert(armed);assert.equal(shown,0);
assert.equal(dragon.innerHTML.split('class="watchHead"').length-1,3);
assert.equal(dragon.innerHTML.split('class="restingHead"').length-1,3);
assert.equal(dragon.innerHTML.split('class="defeatedEye"').length-1,3);
assert(DragonArt.sword.includes(DragonArt.blade)&&FallenDragon.includes(DragonArt.blade));
click('dock');assert.equal(exits,1);assert.equal(shown,0);
click('ground');assert.equal(shown,1);assert.equal(walked,0);
click('ground');assert.equal(walked,1);
BossScene.enterIsland(4);click('site');assert.equal(shown,2);
land.i=1;BossScene.enterIsland(1);assert(!armed);click('ground');assert.equal(walked,2);assert.equal(shown,2);
`,ctx);
console.log('Boss preview: dock, floor, landmark, re-entry, other islands passed');
