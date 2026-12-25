require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const src=require('./load-questions.cjs')()+['art/cube-stacks','art/box-count','ui/quiz-ui'].map(f=>fs.readFileSync('outputs/paper-craft/'+f+'.js','utf8')).join('\n')
const samples=vm.runInNewContext(src+`
const state={crew:{log:{},round:1,history:[]}}
GameRandom.reset(123)
function check(m){
 const black=[],light=[]
 for(const [x,y,h,marked] of m.stacks){
   for(let z=0;z<h;z++)(marked&&z===h-1?black:light).push([x,y,z])
 }
 if(m.countMode==='total')return light.length
 return light.filter(([x,y,z])=>black.some(([a,b,c])=>Math.abs(x-a)+Math.abs(y-b)+Math.abs(z-c)===1)).length
}
const samples={}
for(const difficulty of ['normal','easy','hard']){
 const modes=new Set()
 for(let i=0;i<800;i++){
   const q=JSON.parse(JSON.stringify(QuestionEngine.generate({category:'boxCount',difficulty})))
   assert(q.boxCount&&QuestionValidator.valid(q))
   assert(!QuestionValidator.valid({...q,k:(q.k+1)%4}))
   assert.equal(hasImageChoices(q),q.reverse)
   const mode=q.model.countMode+q.reverse
   modes.add(mode)
   const views=q.reverse?q.views.map((m,j)=>BoxCountArt.choice(q,j)):q.a
   assert.equal(new Set(views).size,4)
   assert.equal(check(q.model),q.target)
   assert(q.target>0)
   for(let j=0;j<4;j++){
     const value=q.reverse?check(q.views[j]):Number(q.a[j])
     assert.equal(value===q.target,j===q.k)
     assert.equal(QuestionEngine.grade(q,q.a[j]).ok,j===q.k)
   }
   if(q.model.countMode==='total'||q.model.stacks.filter(p=>p[3]).length===2)
     samples[mode]??={prompt:q.q,scene:q.reverse?'':CubeStackArt.picture(q.model),views,k:q.k}
 }
 assert.equal(modes.size,4)
}
samples`,{assert,console})
console.log('2400 box count questions passed')
if(process.argv.includes('--preview')){
 let html='<meta charset="utf-8"><style>body{margin:20px;background:#fff3d8;color:#163952;font:bold 21px Tahoma}section{display:flex;align-items:center;gap:12px;margin:12px 0 20px}article,div{flex:1;position:relative;text-align:center;background:#fffefa;border:2px solid #dbc8a6;border-radius:16px;padding:22px 8px 12px}article{flex:1.6;padding:8px}svg{display:block;width:100%;height:145px}b{position:absolute;left:9px;top:3px;color:teal;font-size:17px}</style>'
 for(const name of ['totalfalse','touchingfalse','totaltrue','touchingtrue']){
   const s=samples[name]
   console.log(name,'กขคง'[s.k])
   html+=s.prompt+'<section>'+(s.scene?'<article>'+s.scene+'</article>':'')+s.views.map((v,i)=>'<div><b>'+'กขคง'[i]+'</b>'+v+'</div>').join('')+'</section>'
 }
 fs.writeFileSync('temp/box-count-preview.html',html)
}
