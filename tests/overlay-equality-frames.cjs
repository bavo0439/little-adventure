const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=require('./load-questions.cjs')()+['overlay','equality-reveal']
  .map(name=>fs.readFileSync('outputs/paper-craft/art/'+name+'.js','utf8')).join('\n')

vm.runInNewContext(source+String.raw`
const state={crew:{log:{},round:1,history:[]}}
GameRandom.reset(422)
QuestionSettings.setReverse(Skill.overlay,true)
QuestionSettings.setNegation(Skill.equivalence,true)
let player
const RevealPlayer={mount(board,options){player=options}}
function element(cls){
  const classes=new Set()
  return {cls,children:[],style:{},innerHTML:'',setAttribute(){},
    append(child){this.children.push(child)},
    classList:{add:c=>classes.add(c),contains:c=>classes.has(c),
      toggle:(c,on)=>on?classes.add(c):classes.delete(c)},
    firstElementChild:{getScreenCTM:()=>null,querySelectorAll:()=>[]}}
}
const document={createElement:element}
function block(parent,cls){const el=element(cls);parent.append(el);return el}
function renderChoice(card,q,order,i){
  card.value=order[i]
  card.querySelector=()=>({insertAdjacentHTML(_,html){card.innerHTML+=html}})
}
const countBits=n=>n.toString(2).split('1').length-1
const seen=new Set()
for(const category of ['overlay','equivalence','complexEquivalence']){
  for(let i=0;i<180;i++){
    const q=QuestionEngine.generate({category,difficulty:['easy','normal','hard'][i%3]})
    const order=[...q.a].reverse(),slot=order.indexOf(q.a[q.k])
    const root=element()
    if(q.overlay){
      seen.add('overlay'+q.side+q.reverse)
      const [stage,cards]=OverlayArt.animate(root,q,{order}).children
      const draw=player.onFrame
      draw(0)
      const initial=stage.innerHTML
      draw(.5)
      assert.notEqual(stage.innerHTML,initial)
      assert(!cards.classList.contains('overlayCompared'))
      draw(1)
      assert(cards.classList.contains('overlayCompared'))
      assert.equal((stage.innerHTML.match(/stroke="#5eead4"/g)||[]).length,countBits(q.first&q.second))
      cards.children.forEach((card,j)=>{
        assert.equal(card.value,order[j])
        const mask=q.views[q.a.indexOf(order[j])]
        const combined=q.reverse?mask|q.first:mask
        assert.equal(card.classList.contains('overlayCorrect'),j===slot)
        assert.equal((card.innerHTML.match(/<path transform=/g)||[]).length,countBits(combined^q.result))
        assert.equal(card.innerHTML.includes('overlayHatch'),!!(q.reverse&&(q.first&~mask)))
      })
      draw(0)
      assert.equal(stage.innerHTML,initial)
      assert(!cards.classList.contains('overlayCompared'))
      continue
    }
    seen.add(category+q.reverse)
    const diagrams=Array.from({length:q.complexEquivalence?3:q.level>1?2:1},()=>element())
    const rules=()=>({querySelectorAll:()=>diagrams})
    const board=EqualityReveal.mount(root,q,order,{},rules,()=>'<g/>')
    const [,stage,answers]=board.children
    const [caption,row]=stage.children
    const {onFrame:draw,stepEnds}=player
    const snapshot=t=>{
      draw(t)
      return [caption.textContent,caption.classList.contains('isDone'),row.innerHTML,
        diagrams.map(d=>d.style.opacity),answers.children.map(c=>c.classList.contains('waterCorrect'))]
    }
    const steps=[0,...stepEnds]
    const frames=steps.map(snapshot)
    assert.deepEqual(answers.children.map(c=>c.value),order)
    assert.deepEqual(frames.at(-1)[4],order.map((_,j)=>j===slot))
    assert(frames.at(-1)[0].startsWith('ตอบข้อ '+'กขคง'[slot]))
    assert(frames.at(-1)[3].every(v=>v==='1'))
    for(let j=steps.length-2;j>=0;j--){
      assert.deepEqual(snapshot(steps[j]),frames[j],category+' rewind step '+j)
    }
    assert.deepEqual(snapshot(1),frames.at(-1))
  }
}
assert.equal(seen.size,8)
`,{assert})
console.log('540 overlay and equality reveals passed with shuffled choices, rewind and replay')
