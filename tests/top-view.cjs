require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const src=require('./load-questions.cjs')()+['cube-stacks','top-view'].map(f=>fs.readFileSync('outputs/paper-craft/art/'+f+'.js','utf8')).join('\n')
const samples=vm.runInNewContext(src+`
const state={crew:{log:{},round:1,history:[]}}
GameRandom.reset(42)
const samples={}
for(const difficulty of ['hard','normal','easy']){
 const seen=new Set()
 for(let i=0;i<800;i++){
   const q=QuestionEngine.generate({category:'topView',difficulty})
   const scene=q.model,kind=scene.kind
   seen.add(kind)
   assert(q.topView&&QuestionValidator.valid(q))
   assert(!QuestionValidator.valid({...q,k:(q.k+1)%4}))
   const views=q.views.map((_,j)=>TopViewArt.choice(q,j))
   assert.equal(new Set(views).size,4)
   assert(!/undefined|NaN/.test(views.join('')+TopViewArt.picture(scene,null,true)))
   assert.equal(TopViewArt.choice(JSON.parse(JSON.stringify(q)),q.k),views[q.k])
   if(kind==='blocks'){
     const faces=TopViewArt.picture(scene).matchAll(/<polygon points="([^"]+)" fill="[^"]+" stroke="([^"]+)"/g)
     for(const face of faces){
       if(face[2]==='none')continue // Skip the white center marker.
       const vertices=face[1].split(' ').map(pt=>pt.split(',').map(Number))
       for(let j=0;j<4;j++){
         const [x,y]=vertices[j], [u,v]=vertices[(j+1)%4]
         const length=Math.hypot(x-u,y-v)
         assert(Math.abs(length-1)<1e-9)
       }
     }
     for(const [x,y,h] of scene.stacks){
       assert(scene.stacks.every(([a,b,height])=>a>x||b<y||height>=h))
     }
     const cells=scene.stacks.map(([x,y,h,m])=>[x,y,m])
     assert.deepEqual(q.views[q.k],cells)
     assert.equal(cells.filter(c=>c[2]).length,1)
     assert.equal(new Set(cells.map(c=>c.slice(0,2).join())).size,cells.length)
   }else{
     const {left,back,detail}=scene
     assert.deepEqual(q.views[q.k],{left,back,detail})
   }
   samples[kind]??={prompt:TopViewArt.picture(scene,null,true),views,k:q.k}
 }
 assert.equal(seen.size,3)
}
samples`,{assert,console})
console.log('2400 Top View questions passed')
if(process.argv.includes('--preview')){
 const doc=`<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{background:#fff2d2;font: bold 22px Tahoma;color:#21445b;margin:20px}section{display:flex;align-items:center;gap:12px;margin-bottom:14px}article,div{flex:1;border-radius:17px;background:#fffdf7;position:relative;padding:25px 10px 12px;border:2px solid #dbc69f}article{flex:1.45;background:#fef8e9;padding:12px}svg{display:block;width:100%;height:136px}article svg{height:180px}b{position:absolute;left:10px;top:2px;color:#14766f}p{margin:5px 0 13px}</style><p>มองจากด้านบนตรง ๆ จะเห็นภาพใด</p>`+['blocks','house','board'].map(name=>{
 const s=samples[name]
 console.log(name,'กขคง'[s.k])
 return '<section><article>'+s.prompt+'</article>'+s.views.map((v,i)=>'<div><b>'+'กขคง'[i]+'</b>'+v+'</div>').join('')+'</section>'
 }).join('')
 fs.writeFileSync('temp/top-view-preview.html',doc)
}
