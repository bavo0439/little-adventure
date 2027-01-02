const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const source=require('./load-questions.cjs')()+[
  'art/cube-stacks','art/top-view','art/fold-symmetry','ui/quiz-ui','ui/feedback'
].map(file=>fs.readFileSync('outputs/paper-craft/'+file+'.js','utf8')).join('\n')

vm.runInNewContext(source+`
const state={crew:{log:{},round:1,history:[]}}
GameRandom.reset(42)
const gate={children:[],querySelectorAll:()=>[],querySelector:()=>({after(){}})}
function block(parent,cls,textContent){
  const classes=new Set(cls.split(' '))
  const node={children:[],classes,textContent,classList:{add:c=>classes.add(c),toggle(){}},append(){}}
  parent.children.push(node)
  return node
}
const seen=new Set()
for(const category of ['foldSymmetry','topView']){
  for(let i=0;i<60;i++){
    const q=QuestionEngine.generate({category,difficulty:'hard'})
    const kind=q.model?.kind||category
    seen.add(kind)
    const reversed=[...q.a].reverse()
    // The recorded quiz order takes precedence over a preset, including on retry.
    for(const mode of ['recorded','preset','default']){
      waterChoiceOrder.delete(q)
      q.choiceOrder=mode==='preset'?reversed:mode==='recorded'?q.a:undefined
      if(mode==='recorded')waterChoiceOrder.set(q,reversed)
      const expected=mode==='default'?q.a:reversed
      const earned=i%2===0
      renderFeedback('',[],q,earned,earned,true,{},true,false)
      const board=gate.children.pop()
      const cards=board.children.find(n=>n.classes.has('answers')).children
      assert.equal(cards.length,4)
      assert.equal(cards.map(c=>c.children[0].textContent).join(''),'กขคง')
      assert.deepEqual(cards.map(c=>c.classes.has('overlayCorrect')),
        expected.map(a=>a===q.a[q.k]),kind+' '+mode)
    }
  }
}
assert.deepEqual([...seen].sort(),['blocks','board','foldSymmetry','house'])
`,{assert,box(){}})
console.log('360 feedback cases passed across fold symmetry and all three top views')
