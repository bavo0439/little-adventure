const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=require('./load-questions.cjs')()+[
  'art/cube-stacks','art/box-count','art/water-level','ui/quiz-ui','ui/feedback'
].map(f=>fs.readFileSync('outputs/paper-craft/'+f+'.js','utf8')).join('\n')

vm.runInNewContext(src+String.raw`
const state={crew:{log:{},round:1,history:[]}}
const gate={querySelectorAll:()=>[],querySelector:()=>({after(){}})}
let frame,board
const RevealPlayer={mount(el,options){board=el;frame=options.onFrame}}
function block(p,cls,textContent){
  const el={cls,textContent,children:[],classList:{toggle(name,on){el[name]=on}}}
  p.children?.push(el)
  return el
}
function reveal(q){
  const order=[...q.a].reverse()
  waterChoiceOrder.set(q,order)
  frame=null
  renderFeedback('',[],q,false,false,true,{},true,true)
  assert.equal(typeof frame,'function')
  frame(0)
  return 'กขคง'[order.indexOf(q.a[q.k])]
}
GameRandom.reset(123)
const seen=new Set()
for(let i=0;i<500;i++){
  const q=QuestionEngine.generate({category:'boxCount',difficulty:'hard'})
  const letter=reveal(q)
  const [stage,status]=board.children
  const start=stage.innerHTML
  seen.add(q.model.countMode+q.reverse)
  assert(!start.includes('<text'))
  frame(.5)
  assert.notEqual(stage.innerHTML,start)
  frame(1)
  const labels=[...stage.innerHTML.matchAll(/<text [^>]*>(\d+)<\/text>/g)].map(m=>+m[1])
  assert.deepEqual(labels.sort((a,b)=>a-b),Array.from({length:q.target},(_,j)=>j+1))
  const badges=[...stage.innerHTML.matchAll(/translate\(([^,]+),([^)]+)\)"[^>]*><circle r="([^"]+)"[^>]*stroke-width="([^"]+)"/g)]
  assert.equal(badges.length,q.target)
  for(const [j,[,x,y,r,w]] of badges.entries())for(const [,a,b,s,v] of badges.slice(j+1)){
    assert(Math.hypot(x-a,y-b)>=+r + +s + (+w + +v)/2,'overlapping number badges')
  }
  if(q.reverse)assert(status.textContent.startsWith('ภาพ '+letter+' • '))
  else assert(!status.textContent.startsWith('ภาพ '))
  frame(0)
  assert.equal(stage.innerHTML,start)
}
assert.equal(seen.size,4)
const modes=new Set(),kinds=new Set()
for(let i=0;i<360;i++){
  const q=QuestionEngine.generate({category:i%2?'waterLevel':'waterChange',difficulty:'hard'})
  kinds.add(q.kind||'marble')
  const letter=reveal(q)
  if(q.kind!=='tubePour'){
    const cards=board.children.find(el=>el.cls==='answers').children
    const single=['tilt','tank','tube','transfer'].includes(q.kind)
    assert.equal(cards.length,single?1:4)
    assert.deepEqual(cards.filter(c=>c.waterCorrect).map(c=>c.children[0].textContent),[letter])
    const svg=()=>cards.map(c=>c.children[1].innerHTML).join('')
    const start=svg()
    for(const t of [.25,.5,.75,1]){
      frame(t)
      assert(!/NaN|Infinity|undefined/.test(svg()))
    }
    assert.notEqual(svg(),start,q.kind||'marble')
    frame(0)
    assert.equal(svg(),start)
    continue
  }
  modes.add(q.atRim)
  const stage=board.children.find(el=>el.innerHTML?.includes('<svg'))
  const legend=board.children.find(el=>el.cls==='foldLegend')
  assert(legend.textContent.startsWith('ภาพ '+letter+' • '))
  const overflow=()=>stage.innerHTML.includes('stroke-dasharray="8 5"')
  assert(!WaterLevelArt.prompt(q).includes('stroke-dasharray="8 5"'))
  const start=stage.innerHTML
  frame(.2)
  assert.equal(overflow(),q.atRim)
  frame(.6)
  assert(overflow())
  frame(1)
  assert(!overflow()&&!stage.innerHTML.includes('stroke-dasharray="10 4"'))
  frame(0)
  assert.equal(stage.innerHTML,start)
}
assert.equal(modes.size,2)
assert.deepEqual([...kinds].sort(),['hole','marble','mix','shape','tank','tilt','transfer','tube','tubePour'])
`,{assert,box(){}})
console.log('Box counts, label spacing, shuffled letters, U-tube overflow timing and replay passed')
