const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const read=file=>fs.readFileSync('outputs/paper-craft/'+file,'utf8')
const source=[require('./load-questions.cjs')(),read('gameplay/catalog.js'),read('art/perspective.js')].join('\n;')
vm.runInNewContext(source+`
GameRandom.reset(421)
for(const level of [1,2]){
  const sides=new Set()
  for(let i=0;i<100;i++){
    const set=PerspectiveQuiz.series({level,perspective:true},{},5,false)
    for(const q of set){
      const p=q.cells.findIndex(stack=>stack.length===2&&stack[1]===7)
      if(p<0||q.cells.some((stack,j)=>j!==p&&stack.length>1))continue
      sides.add(q.d)
      // Overhead uses the floor grid. Side views use one row per layer.
      const x=p%3,y=Math.floor(p/3)
      const slot=[x,2-y,2-x,y,p][q.d]
      assert.equal(q.views[q.k][slot]%10,7)
      assert.equal(new Set(q.a).size,4)
      for(const answer of shuffle(q.a)){
        const index=q.a.indexOf(answer)
        if(q.d===4&&index!==q.k)continue
        const view=q.views[index]
        assert.equal(view.length,q.d===4?9:6)
        const ball=view.findIndex(id=>id%10===7)
        assert(ball>=0&&(q.d===4||ball<3))
        const svg=PerspectiveArt.choice(q,index)
        assert(svg.includes('translate('+50*(ball%3)+' '+50*Math.floor(ball/3)+')"><g transform="translate(24 24) scale(1)"'))
      }
    }
  }
  assert.equal(sides.size,5)
}
`,{assert})
console.log('Perspective layer 2 and overhead choices OK')
