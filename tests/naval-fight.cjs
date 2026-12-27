const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const files=['core/config.js','core/cannon-status.js','art/currency-icons.js','naval/math.js','naval/fight.js']
const code=files.map(f=>fs.readFileSync('outputs/paper-craft/'+f,'utf8')).join('\n')+'\nstartClash()'
function element(){
  return {append(){},prepend(){},remove(){},setAttribute(key,value){this[key]=value},replaceChildren(){},beginElementAt(){},style:{}}
}
const burstContext={
  save(){},restore(){},rotate(){},setTransform(){},strokeText(){},fillText(){},drawImage(){},scale(){},translate(){},clearRect(){},beginPath(){},closePath(){},fill(){},stroke(){},
  moveTo(){},lineTo(){},fillRect(){},createRadialGradient(){return {addColorStop(){}}},
  arc(x,y,r){assert(Number.isFinite(x+y+r)&&r>0)}
}
const document={body:element(),createElement(){return {...element(),getContext:()=>({...burstContext})}},createElementNS:element,querySelector:element,getElementById:element}
for(const ship of ['small','medium','large']){
  const localStorage={getItem(){return this.value},setItem(k,v){this.value=v}}
  vm.runInNewContext(code+`
    for(const c of cannons){
      for(let i=0;i<2000;i++){
        const {formula,answer:a,values}=navalQuestion(c.level)
        const [x,op,y]=formula.split(' ').map(v=>Number(v)||v)
        const plus=op==='+'
        assert(a>=0&&a===(plus?x+y:x-y))
        assert(values.includes(a)&&values.length===4&&new Set(values).size===4)
        if(c.i===0)assert(x<10&&y<10&&a<=10)
        if(c.i===1)assert(plus?x<10&&y<10&&a>=11&&a<=15:x>=11&&x<=15&&a<10)
        if(c.i===2)assert(plus?(x>10||y>10)&&a<=20:x>=11&&x<=20)
      }
      const old=c.q
      const wrong=old.values.filter(v=>v!==old.answer)
      answer(c,wrong[0]);assert(c.hp===90&&c.q===old)
      answer(c,wrong[1]);assert(c.hp===80&&c.q!==old)
      answer(c,c.q.answer);assert.equal(c.phase,'loaded')
    }
    const before=hp
    update(0);assert.equal(hp,before)
    const original=cannons.map(c=>c.q)
    const views=cannons.map(c=>c.view.choices)
    cannons.forEach(ignite)
    update(2219);assert(cannons.every(c=>c.phase==='burn'))
    update(2220);update(3449);assert.equal(hp,before)
    assert(cannons.every((c,i)=>c.phase==='flight'&&c.q===original[i]))
    update(3450);assert.equal(hp,before-45)
    assert(cannons.every((c,i)=>c.phase==='quiz'&&c.q!==original[i]))
    assert(cannons.every((c,i)=>c.view.choices===views[i]&&c.view.quiz.style.visibility===''))
    assert.equal(sprites.size,1) // only simultaneous outgoing impacts need a texture
    const cached=sprites.get(2).sprite
    update(3520)
    assert.equal(sprites.get(2).sprite,cached)
    assert.equal(labels.size,3)
    assert.equal(navalShotSeconds,7)
    assert.equal(nextShot,navalShotSeconds*1000)
    update(6999);assert(!events.some(e=>e.from?.startsWith('navy')))
    update(7000);assert.equal(nextShot,14000)
    update(8230)
    assert.equal(cannons.reduce((a,c)=>a+c.hp,0),240-type.damage)
    const [a,b,c]=cannons
    answer(a,a.q.answer);ignite(a)
    damage(a,100,true);update(11000)
    assert(!ended&&!events.some(e=>e.from==='pirate1'))
    answer(b,b.q.answer)
    damage(b,100,true);ignite(b)
    assert.equal(b.phase,'dead')
    answer(c,c.q.answer)
    ignite(c)
    c.lit=13000
    update(13999);assert.equal(c.phase,'burn')
    update(14000);assert.equal(nextShot,21000)
    assert(events.some(e=>e.to==='pirate3'&&e.start===14000))
    damage(c,100,true)
    for(const gun of cannons){
      answer(gun,1);ignite(gun)
      assert.equal(gun.phase,'dead')
      assert.equal(gun.q,null)
    }
    update(16000)
    assert(!events.some(e=>e.from?.startsWith('pirate')))
    assert(ended)
    assert.equal(CannonStatus.read().length,3)
    assert(mounts[2].sprite.href.endsWith('right-broken.png'))
  `,{document,Path2D:class {},innerWidth:844,innerHeight:390,devicePixelRatio:3,localStorage,location:{search:'?ship='+ship},URLSearchParams,assert,performance:{now:()=>0},requestAnimationFrame(){},window:{}})
}
console.log('Naval fight OK')
vm.runInNewContext(code+`
  update(6999);assert.equal(events.length,0)
  update(7000);assert.equal(events.length,1)
  assert(events[0].from.startsWith('navy'))
  update(8230);assert.equal(cannons.reduce((sum,c)=>sum+c.hp,0),300-type.damage)
  update(14000);assert(events.some(e=>e.start===14000&&e.from?.startsWith('navy')))
`,{document,Path2D:class {},innerWidth:844,innerHeight:390,devicePixelRatio:3,localStorage:{getItem:()=>null,setItem(){}},location:{search:''},URLSearchParams,assert,performance:{now:()=>0},requestAnimationFrame(){},window:{}})




const store={getItem(){return this.saved},setItem(k,v){this.saved=v}}
function round(check,search=''){
  vm.runInNewContext(code+'\n'+check,{document,Path2D:class {},innerWidth:844,innerHeight:390,devicePixelRatio:3,localStorage:store,location:{search},URLSearchParams,assert,performance:{now:()=>0},requestAnimationFrame(){},window:{}})
}
round(`
  damage(cannons[1],100,true)
  damage(cannons[2],10,false)
  assert.equal(CannonStatus.read().length,0)
  hp=10
  answer(cannons[0],cannons[0].q.answer)
  ignite(cannons[0]);update(2220);update(3450)
  assert(ended&&hp===0)
  assert.equal(CannonStatus.read().join(),'center')
`)
round(`
  assert(!ended&&mounts[1].broken)
  assert.equal(cannons[1].q,null)
  assert.equal(cannons[1].hp,0)
  assert.equal(cannons[2].hp,100)
  ignite(cannons[1]);assert.equal(cannons[1].phase,'dead')
  damage(cannons[0],100,true);damage(cannons[2],100,true)
`)
round('assert(ended&&cannons.every(c=>!c.hp&&!c.q))')
console.log('Cannon persistence OK')
for(let i=0;i<2;i++){
  round(`
    assert.equal(hp,200)
    assert(!ended&&cannons.every(c=>c.hp===100&&c.phase==='quiz'&&c.q))
    hp=15
    damage(cannons[0],100,true)
    finishBattle()
  `,'?advanced=1&miniGames=1')
}
round('assert(ended&&cannons.every(c=>!c.hp))')
console.log('Advanced starts at full HP without repairing voyage cannons')
for(const won of [true,false]){
  const outcomes=[]
  const frameElement={settle(value){outcomes.push(value);return 'reward'}}
  vm.runInNewContext(code+'\nhp=won?0:type.hp;finishBattle();draw();draw()',{
    document,Path2D:class {},innerWidth:1024,innerHeight:768,devicePixelRatio:2,won,localStorage:{getItem:()=>null,setItem(){}},
    location:{search:'?ship=small'},URLSearchParams,performance:{now:()=>0},
    requestAnimationFrame(){},window:{frameElement}
  })
  assert.deepEqual(outcomes,[won])
}
console.log('Map clash reports the result once')

for(const map of [true,false]){
  const actions=[]
  const frameElement=map?{settle(outcome){actions.push(outcome)},leave(){actions.push('leave')}}:null
  vm.runInNewContext(code+`
    damage(cannons[0],100,true)
    flee();flee()
    assert(ended)
    assert.equal(CannonStatus.read().join(),practice?'':'left')
  `,{document,Path2D:class {},innerWidth:844,innerHeight:390,devicePixelRatio:3,assert,localStorage:{getItem(){return this.value},setItem(k,v){this.value=v}},
    location:{search:map?'?ship=small':'?advanced=1&miniGames=1&difficulty=easy',replace(url){actions.push(url)}},
    URLSearchParams,performance:{now:()=>0},requestAnimationFrame(){},window:{frameElement}})
  assert.deepEqual(actions,map?['flee','leave']:['../index.html?advanced=1&miniGames=1&difficulty=easy'])
}
console.log('Flee saves broken cannons and exits once')

{
  const dialog={showModal(){},pauseAnimations(){},unpauseAnimations(){}}
  const clock={now:()=>0}
  vm.runInNewContext(code+`
    const c=cannons[0]
    answer(c,c.q.answer);ignite(c)
    performance.now=()=>1000
    confirmFlee()
    update(31000)
    assert.equal(c.phase,'burn');assert.equal(nextShot,7000)
    performance.now=()=>31000
    dialog.onclose()
    update(32219);assert.equal(c.phase,'burn')
    update(32220);assert.equal(c.phase,'flight')
    update(36999);assert.equal(nextShot,7000)
    update(37000);assert.equal(nextShot,14000)
  `,{Path2D:class {},innerWidth:844,innerHeight:390,devicePixelRatio:3,document:{...document,getElementById:id=>id==='retreat'?dialog:element(),querySelector:q=>q==='#deckLayer'?dialog:element()},
    dialog,assert,localStorage:{getItem:()=>null},location:{search:''},URLSearchParams,
    performance:clock,requestAnimationFrame(){},window:{}})
}
console.log('Retreat confirmation freezes fuse and navy clock')

{
  const frameElement={settle(result,snapshot){
    assert.equal(result,'flee')
    this.remainingHp=JSON.parse(JSON.stringify(snapshot))
  },leave(){}}
  const fight=actions=>vm.runInNewContext(code+'\n'+actions,{document,Path2D:class {},innerWidth:844,innerHeight:390,devicePixelRatio:3,assert,
    localStorage:{getItem:()=>null,setItem(){}},location:{search:'?ship=medium'},
    URLSearchParams,performance:{now:()=>0},requestAnimationFrame(){},window:{frameElement}})
  fight('hp=155;damage(cannons[0],100,true);damage(cannons[1],15,false);damage(cannons[2],30,false);flee()')
  fight(`
    assert.equal(hp,155)
    assert.equal(cannons.map(c=>c.hp).join(),'0,85,70')
    assert.equal(cannons[0].phase,'dead')
    hp-=10;damage(cannons[1],15,false);flee()
  `)
  fight("assert.equal(hp,145);assert.equal(cannons.map(c=>c.hp).join(),'0,70,70')")
  delete frameElement.remainingHp
  fight("assert.equal(hp,200);assert.equal(cannons.map(c=>c.hp).join(),'100,100,100')")
}
console.log('Same ship retains HP across repeated retreats')

{
  const handlers={},buffers=[]
  const audioStub={
    createBuffer(channels,n,rate){
      const data=new Float32Array(n)
      buffers.push(data)
      assert.equal(rate,44100)
      return {getChannelData:()=>data}
    },
    createBufferSource(){return {connect(){},start(){assert(this.buffer)}}}
  }
  const env={document,Path2D:class {},innerWidth:1024,innerHeight:768,devicePixelRatio:2,assert,
    window:{AudioContext:class {},addEventListener(name,fn){handlers[name]=fn}},audioStub,
    location:{search:''},URLSearchParams,performance:{now:()=>0},requestAnimationFrame(){},
    localStorage:{getItem:()=>null}}
  vm.createContext(env)
  vm.runInContext(code+';audio=audioStub;for(let i=0;i<8;i++)boom(true);boom(false);boom(false)',env)
  assert.equal(buffers.length,4)
  assert(buffers.every(data=>data.some(x=>x!==0)))
  assert.equal(vm.runInContext('viewScale',env),1.28)
  env.innerWidth=768;env.innerHeight=1024
  handlers.resize()
  assert.equal(vm.runInContext('viewScale',env),.96)
}
console.log('Clash audio buffers reused and viewport updated on rotation')
