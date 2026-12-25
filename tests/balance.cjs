require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=require('./load-questions.cjs')()+['quiz-icons','balance'].map(n=>fs.readFileSync('outputs/paper-craft/art/'+n+'.js','utf8')).join('\n')
const state={crew:{log:{},history:[],round:1}}
const ctx={state,block:()=>({style:{}})}
const {engine,art,icons,config,skill}=vm.runInNewContext(src+'\n;({engine:QuestionEngine,art:BalanceArt,icons:QuizIcons,config:QuestionSettings,skill:Skill.balance})',ctx)
assert(!config.supports(skill,'reversible')&&!config.supports(skill,'negation'))
const permute=a=>a.length?a.flatMap(x=>permute(a.filter(y=>x!==y)).map(p=>[x,...p])):[[]]
const orders=permute([1,3,9,27])
for(const difficulty of ['easy','normal','hard']){
 const seen=new Set()
 for(let i=0;i<1000;i++){
   const q=engine.generate({category:skill,difficulty})
   seen.add(q.high)
   const possible=orders.filter(weights=>q.scales.every(row=>{
     const total=pan=>pan.reduce((n,j)=>n+weights[j],0)
     return (total(row.left)-total(row.right))*(row.leftDown?1:-1)>0
   }))
   assert.equal(possible.length,1)
   assert.equal(possible[0][q.k],q.high?27:1)
   assert(q.images.every(x=>icons.shape(x)))
   const svg=art.render(null,q).innerHTML
   assert.equal(svg.match(/<svg /g).length,3)
   assert(!svg.includes('undefined'))
   if(process.env.PREVIEW&&i===0&&difficulty==='hard'){
     const choices=q.images.map((x,j)=>'<span><svg viewBox="0 0 100 100" fill="none" stroke="#203d50" stroke-width="4">'+icons.shape(x)+'</svg>'+'กขคง'[j]+'</span>').join('')
     fs.writeFileSync('temp/scale-preview.html','<meta charset=utf-8><style>body{background:#fff6da;text-align:center;color:#164456;font:bold 22px Tahoma}div{display:flex;margin:12px}span{display:inline-grid;background:white;border-radius:14px;padding:8px 27px;margin:6px}span svg{width:64px}</style>'+q.q+'<div>'+svg+'</div>'+choices)
   }
 }
 assert.equal(seen.size,2)
}
console.log('3000 balance questions passed')
