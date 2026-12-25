require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=require('./load-questions.cjs')()+['quiz-icons','equivalence'].map(f=>fs.readFileSync('outputs/paper-craft/art/'+f+'.js','utf8')).join('\n')
const state={crew:{round:1,log:{},history:[]}}
let row
const block=()=>row={style:{}}
const {engine,art}=vm.runInNewContext(source+'\nGameRandom.reset(841);({engine:QuestionEngine,art:EquivalenceArt})',{state,block})
const pages=[]
for(const difficulty of ['easy','normal','hard']){
 const seen=new Map()
 for(let i=0;i<700;i++){
   const q=engine.generate({category:'equivalence',difficulty})
   seen.set(q.type,(seen.get(q.type)||0)+1)
   let result=0
   for(let j=0;j<q.count;j++)result+=q.first
   if(q.level===3)assert.equal(Math.abs(q.delta),1)
   else assert.equal(q.delta,0)
   result+=q.delta
   if(q.level!==1)result*=q.second
   assert.equal(q.negation,false)
   const needed=q.reverse?q.count:result
   const answers=q.a.filter(v=>q.negation?Number(v)<needed:Number(v)===needed)
   assert.equal(answers.length,1)
   assert.equal(q.a[q.k],answers[0])
   assert.equal(new Set(q.a).size,4)
   art.render(null,JSON.parse(JSON.stringify(q)))
   assert.equal(row.innerHTML.match(/<svg /g).length,q.level===1?1:2)
   assert(![q.q,q.why,row.innerHTML].join().includes('undefined'))
   if(i<7&&q.level===3)pages.push('<section><b>'+q.title+'</b>　'+q.q+'<div>'+row.innerHTML+'</div>'+q.a.join('　　 ')+'</section>')
 }
 assert.equal(seen.size,7)
 for(const count of seen.values())assert.equal(count,100)
}
if(process.env.PREVIEW)fs.writeFileSync('temp/eq-demo.html','<meta charset=utf-8><style>body{background:#def3ef;color:#16384b;text-align:center;font:17px Tahoma}section{padding:8px;margin:6px;background:#fff7e1;border-radius:12px}div{display:flex}b{color:#187869}</style>'+pages.join(''))
const storage={data:JSON.stringify({28:{levels:[2],negation:false,reversible:false}}),getItem(){return this.data},setItem(k,v){this.data=v}}
const read=()=>vm.runInNewContext(source+'\nQuestionSettings',{localStorage:storage})
const config=read()
assert(config.supports(28,'negation')&&!config.get(28).negation&&config.get(28).reversible)
storage.data=JSON.stringify({28:{levels:[2],negation:true,reversible:true},equivalenceFlags:1})
assert.equal(read().get(28).negation,true)
config.setNegation(28,true)
assert.equal(read().get(28).negation,true)
config.setReverse(28,false)
config.setNegation(28,false)
const saved=read().get(28)
assert(!saved.reversible&&!saved.negation&&saved.levels.join()==='2')
console.log('2100 equivalence cases and saved settings passed')
