const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const bases=[]
const ctx=vm.createContext({Skill:{paperFold:1},item:(skill,q,a,data)=>bases.push({skill,q,a,...data})})
for(const file of ['core/random','questions/config','questions/generators/paper-fold','questions/question-validator','art/paper-fold']){
  vm.runInContext(fs.readFileSync('outputs/paper-craft/'+file+'.js','utf8'),ctx)
}
const [gen,art,validator]=vm.runInContext('GameRandom.reset(703); addFoldQuestions(1); [FoldGenerator,FoldArt,QuestionValidator]',ctx)

// Reflections preserve the original folded region. Compare its scanlines
// independently of path winding and polygon order.
function signature(p,h){
  if(!p.polygons){
    assert(p.x>=0&&p.x<=50&&p.y>=0&&p.y<=h)
    return [p.shape,p.x,p.y].join(',')
  }
  for(const poly of p.polygons)for(const [x,y] of poly)assert(x>=0&&x<=50&&y>=0&&y<=h)
  const rows=[]
  for(let y=.5;y<h;y++){
    const hits=[]
    for(const poly of p.polygons){
      let [a,b]=poly.at(-1)
      for(const [x,v] of poly){
        if((b>y)!==(v>y))hits.push(Math.round(a+(y-b)*(x-a)/(v-b)))
        a=x
        b=v
      }
    }
    rows.push(hits.sort((a,b)=>a-b).join(','))
  }
  return rows.join('|')
}
assert.equal(bases.length,3)
for(const base of bases){
  const session={},shapes=new Set(),turns=new Set()
  for(let n=0;n<1000;n++){
    const q=JSON.parse(JSON.stringify(gen.draw(base,session))),r=gen.reverse(q)
    shapes.add(q.paper[q.k].shape)
    turns.add(q.turn)
    assert.equal(new Set(q.paper.map(p=>signature(p,q.fold===1?100:50))).size,4)
    for(const [question,other] of [[q,r],[r,q]]){
      assert(validator.valid(question))
      const choices=question.a.map((_,i)=>art.choice(question,i))
      assert.equal(new Set(choices).size,4)
      assert.equal(choices[question.k],art.prompt(other))
    }
  }
  assert.equal(shapes.size,base.fold===1?11:13)
  assert.equal(turns.size,base.fold===1?2:4)
  console.log('Fold level',base.level,'passed 1000 forward and reverse pairs')
}

function checkHistory(count){
  let session={}
  const images=[],patterns=[],sizes=new Set()
  for(let i=0;i<count;i++){
    if(i%50===0)session=JSON.parse(JSON.stringify(session))
    const q=gen.draw(bases[i%3],session),p=q.paper[q.k]
    const prompts=[art.prompt(q),art.prompt(gen.reverse(q))]
    assert(!images.some(pair=>pair.some((svg,j)=>svg===prompts[j])))
    images.push(prompts)
    if(images.length>20)images.shift()
    const pattern=p.kind==='corner'?'corner':p.shape+':'+p.kind
    assert(!patterns.includes(pattern))
    patterns.push(pattern)
    if(patterns.length>5)patterns.shift()
    assert.equal(session.foldHistory.length,images.length)
    if(p.kind==='corner')sizes.add(p.radius)
  }
  return sizes
}
assert.equal(checkHistory(30000).size,13)
vm.runInContext('GameRandom.reset(); Math.random=()=>0',ctx)
checkHistory(100)
console.log('History checks passed with seeded and constant random sources')
