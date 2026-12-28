const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({assert});
const read=f=>fs.readFileSync('outputs/paper-craft/'+f,'utf8');
for(const f of ['core/config.js','battle/config.js','core/random.js','questions/math/config.js','questions/math/math-choices.js','questions/math/math-generator.js','questions/math/math-engine.js','battle/fire-math.js','art/fireballs.js','battle/fire-fight.js'])vm.runInContext(read(f),ctx);
vm.runInContext(`
for(const [mode,limit,base,count] of [['easy',10,8000,4],['normal',12,7000,4],['hard',12,6000,4]]){
 const kinds=new Set();
 for(let i=0;i<10000;i++){
  const q=FireMath.question(mode);
  kinds.add(q.ops.join(''));
  const ms=base+(q.numbers.length===3?5000:0);
  if(q.numbers.length===3)assert(q.numbers.reduce((a,b)=>a+b)<=12);
  assert.equal(q.ms,ms);assert.equal(q.choices.length,count);
  assert.equal(new Set(q.choices).size,count);
  assert(q.choices.includes(q.answer));assert(q.choices.every(x=>x>=0&&x<=limit));
  assert(q.numbers.every(n=>Number.isInteger(n)&&n>=1&&n<=9));
  assert.equal(q.ops.length,q.numbers.length-1);
  assert(mode==='easy'?q.numbers.length===2:[2,3].includes(q.numbers.length));
  let sum=q.numbers[0];
  q.ops.forEach((op,j)=>{sum+=op==='+'?q.numbers[j+1]:-q.numbers[j+1];assert(sum>=0&&sum<=limit)});
  const expected=[q.numbers[0]];
  q.ops.forEach((op,j)=>expected.push(op,q.numbers[j+1]));
  expected.push('=',sum);
  const blank=q.tokens.indexOf('?');
  assert(q.numbers.length===3?blank===expected.length-1:[0,2,4].includes(blank));
  assert.equal(q.answer,expected[blank]);
  expected[blank]='?';
  assert.deepEqual(q.tokens,expected);
  const [a,b]=q.choices.filter(x=>x!==q.answer);
  const direct=FireMath.round(q,10);
  assert.equal(direct.resolve(q.answer,10+ms-1),'hit');
  if(q.numbers.length===3){
    assert.equal(FireMath.round(q,10).resolve(q.answer,10+base+2500),'hit')
  }
  const r=FireMath.round(q,10);
  assert.equal(r.resolve(a,20),'retry');assert(!r.resolve(a,21));
  assert.equal(r.resolve(q.answer,ms+9),'hit');assert(!r.resolve(null,ms+11));
  assert.equal(FireMath.round(q,10).resolve(q.answer,ms+10),'timeout');
  const m=FireMath.round(q,0);m.resolve(a,1);assert.equal(m.resolve(b,2),'miss');assert(!m.resolve(q.answer,3));
 }
 assert.equal(kinds.size,mode==='easy'?2:6)
}
let now=0,task,frame,delay,dialogs=0;
const performance={now:()=>now};
let swings=0,slashes=0,flames=0,blasts=0;const GameSound={answer(correct){assert.equal(correct,false)},result(){},explosion(){blasts++},slash(){slashes++},flame(){flames++}};
const BattleEffects={attach(){},swing(){swings++}};
function setTimeout(f,ms){task=f;delay=ms}function clearTimeout(){}function requestAnimationFrame(f){frame=f}function cancelAnimationFrame(){}
function hint(){} function save(){} function labelAction(){}function chooseLevel(){}
let dockChanges=0;const nodes=[0,1,2,3,4],BigIsland={showDefeat(el){assert.equal(el,4);dockChanges++}};
const BossScene={preview:true},levels={hard:{max:3}};
const state={life:2,difficulty:'hard',ashore:4};
const elements={};
function el(){return {firstElementChild:{offsetWidth:40},classList:{names:new Set(),add(n){this.names.add(n)},remove(...ns){ns.forEach(n=>this.names.delete(n))}},style:{},children:[],replaceChildren(){this.children=[]},append(b){this.children.push(b)},setAttribute(){},querySelector:()=>({classList:{remove(){}},offsetTop:0,offsetHeight:100,offsetWidth:100,offsetLeft:100}),querySelectorAll:()=>[],offsetWidth:100,offsetHeight:90}}
const document={createElement:el};
function $(id){return elements[id]??=el()}
$('lives').children=[el(),el(),el()];
$('battle').close=()=>$('battle').onclose();
$('end').showModal=()=>dialogs++;
let generated=0;
FireMath.question=()=>({
 ...(generated++===0?{ms:11000,bonusMs:5000,tokens:[5,'+',5,'−',1,'=','?'],numbers:[5,5,1],ops:['+','−']}:{ms:6000,bonusMs:0,tokens:[5,'+',4,'=','?'],numbers:[5,4],ops:['+']}),
 answer:9,choices:[7,8,9,10]
});
FireFight.start();assert.equal($('shotTime').textContent,11);task();
assert.equal($('shotTime').textContent,11);assert.equal(generated,1);
now+=7000;frame();assert.equal($('shotTime').textContent,4);
const click=n=>$('fireChoices').children[n].onclick();
click(0);assert.equal(swings,1);assert.equal(blasts,0);assert(!$('battle').classList.names.has('kidHurt'));click(2);assert.equal(swings,2);assert.equal(state.life,2);assert.equal(state.dragonHP,6);task();
assert.equal($('shotTime').textContent,6);
click(0);click(1);assert.equal(swings,4);assert.equal(blasts,0);assert.equal(state.life,2);now+=380;frame();
assert.equal($('fireRow').style.transform,'translate(122px,8px)');
assert($('battle').classList.names.has('kidHurt'));assert.equal(blasts,1);assert.equal(state.life,1);assert.equal(state.dragonHP,6);task();
for(let i=0;i<6;i++){click(2);task()}
assert.equal(dockChanges,1);assert.equal(state.dragonHP,0);assert.equal(state.life,1);assert($('battle').classList.names.has('dragonDown'));
state.dragonHP=7;FireFight.start();task();assert(!$('battle').classList.names.has('dragonDown'));now+=6000;frame();task();
assert.equal($('fireRow').style.transform,'translate(122px,8px)');
assert($('battle').classList.names.has('kidHurt'));assert.equal(blasts,2);assert.equal(swings,10);assert.equal(slashes,7);assert.equal(flames,9);
assert.equal(state.life,0);assert.equal(state.dragonHP,7);assert.equal(state.ashore,null);
assert($('battle').classList.names.has('captainDown'));assert.equal(dialogs,0);assert.equal(delay,2400);
task();assert.equal(dialogs,1);
state.life=1;FireFight.start();assert(!$('battle').classList.names.has('captainDown'));task();
click(0);click(1);now+=380;frame();assert.equal(delay,450);task();
assert($('battle').classList.names.has('captainDown'));assert.equal(dialogs,1);task();assert.equal(dialogs,2);assert.equal(blasts,3);
`,ctx);
console.log('30000 questions, retry, double miss, deadlines, remaining hearts, victory and defeat passed')

