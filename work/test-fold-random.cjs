require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync('outputs/paper-craft/'+f,'utf8')
const ctx={assert,panels:[],pick:a=>a[Math.floor(Math.random()*a.length)],shuffle:a=>a.sort(()=>Math.random()-.5)}
vm.runInNewContext(read('questions/config.js')+'\n'+read('questions/generators/paper-fold.js').replace('return {draw,reverse}', 'return {draw,reverse,create,shapes,places}')+read('art/paper-fold.js')+`
for(const folds of [1,2]){
 const base={fold:folds}
 const session={};let last
 for(let i=0;i<300;i++){
   const q=FoldGenerator.draw(base,session),key=q.paper[q.k]
   if(last){assert.notEqual(last.kind,key.kind);assert.notEqual(last.shape,key.shape)}
   last=key
 }
 for(let i=0;i<1000;i++){
   const q=FoldGenerator.draw(base,session)
   if(!q.paper[q.k].polygons)continue
   const rev=FoldGenerator.reverse(JSON.parse(JSON.stringify(q)))
   for(const entry of q.paper)for(const poly of entry.polygons){
     assert(poly.every(([x,y])=>x>=0&&x<=50&&y>=0&&y<=(folds===1?100:50)))
   }
   for(const item of [q,rev]){
     assert.equal(new Set(item.a).size,4)
     assert.equal(new Set(item.a.map((_,j)=>FoldArt.choice(item,j))).size,4)
   }
   assert.equal(FoldArt.prompt(q),FoldArt.choice(rev,q.k))
   assert.equal(FoldArt.prompt(rev),FoldArt.choice(q,q.k))
 }
 for(const p of FoldGenerator.places(folds))for(const s of FoldGenerator.shapes)for(const offset of [-8,0,8]){
   const q=FoldGenerator.create(base,s,p,offset)
   assert.equal(new Set(q.a).size,4)
   const choices=q.a.map((_,i)=>FoldArt.choice(q,i))
   assert.equal(new Set(choices).size,4)
   assert.equal(FoldArt.choice(JSON.parse(JSON.stringify(q)),q.k),choices[q.k])
   assert(FoldArt.unfold(q).includes(choices[q.k].split('stroke-width=".65">')[1]))
   if(!offset)panels.push('<div>'+FoldArt.prompt(q)+choices[q.k]+'</div>')
 }
}
`,ctx)
fs.writeFileSync('temp/fold-matrix.html','<style>body{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}div{background:#fff6dd;padding:5px}svg{width:50%;height:100px}</style>'+ctx.panels.join(''))
console.log('99 basic cases and 2000 mixed draws passed')
