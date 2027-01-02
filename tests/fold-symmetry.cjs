const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const source=require('./load-questions.cjs')()+['art/fold-symmetry','ui/quiz-ui'].map(f=>fs.readFileSync('outputs/paper-craft/'+f+'.js','utf8')).join('\n')
// Compare the rendered polygons by reflecting vertices about the actual dashed line.
function matches(svg,mode){
 const [,x,y,X,Y]=svg.match(/<path d="M(\d+) (\d+) L(\d+) (\d+)"/).map(Number)
 const dx=X-x,dy=Y-y
 assert(dx&&dy&&Math.max(Math.abs(dx),Math.abs(dy))===100)
 const [a,b]=Array.from(svg.matchAll(/<polygon points="([^"]+)"/g),m=>m[1].split(' ').map(p=>p.split(',').map(Number)))
 const free=[...a,...b].filter(([u,v])=>u>0&&v>0&&u<100&&v<100&&Math.abs((u-x)*dy-(v-y)*dx)>.15)
 assert(free.length<=2,svg)
 const lines=Array.from(svg.matchAll(/<polyline points="([^"]+)"/g),m=>m[1].split(' ').map(p=>p.split(',').map(Number)))
 assert.equal(lines.length,1)
 const [p,r]=lines[0]
 assert(lines[0].flat().every(n=>n>=0&&n<=100))
 const signed=([u,v])=>(u-x)*dy-(v-y)*dx
 assert(signed(p)*signed(r)<0)
 assert(svg.indexOf('<polyline')>svg.indexOf('stroke-dasharray'))
 for(const poly of [a,b]){
   assert(poly.flat().every(n=>n>=0&&n<=100))
   const cross=([u,v],[s,t],[p,q])=>(s-u)*(q-v)-(t-v)*(p-u)
   for(let i=0;i<poly.length;i++)for(let j=i+2;j<poly.length;j++){
     const r=poly[i],s=poly[i+1],t=poly[j],u=poly[(j+1)%poly.length]
     assert(!(cross(r,s,t)*cross(r,s,u)<0&&cross(t,u,r)*cross(t,u,s)<0),svg)
   }
 }
 const reflected=(left,right)=>left.every(([u,v])=>{
   const t=((u-x)*dx+(v-y)*dy)/(dx*dx+dy*dy)
   return right.some(([p,q])=>Math.hypot(2*(x+t*dx)-u-p,2*(y+t*dy)-v-q)<.003)
 })
 const shape=reflected(a,b),line=reflected([p],[r])
 return mode==='type'?Number(!shape)+2*Number(!line):shape&&line
}
vm.runInNewContext(source+`
const state={crew:{log:{},round:1,history:[]}}
GameRandom.reset(711)
for(const difficulty of ['easy','normal','hard']){
 let corner=0
 for(let i=0;i<800;i++){
   const q=JSON.parse(JSON.stringify(QuestionEngine.generate({category:'foldSymmetry',difficulty})))
   assert(q.foldSymmetry&&hasImageChoices(q)&&QuestionValidator.valid(q))
   assert(!QuestionValidator.valid({...q,k:(q.k+1)%4}))
   if(q.axisVector.every(v=>Math.abs(v)===50))corner++
   const choices=q.a.map((a,j)=>FoldSymmetryArt.choice(q,j))
   assert.equal(new Set(choices).size,4)
   assert.equal(choices.map(s=>matches(s,'type')).sort().join(),'0,1,2,3')
   assert.equal(choices.filter(matches).length,1)
   for(const a of shuffle(q.a))assert.equal(QuestionEngine.grade(q,a).ok,matches(choices[q.a.indexOf(a)]))
   if(i<10){
     const mk=cls=>({cls,children:[],innerHTML:'',textContent:'',classList:{toggle(){},add(c){this._c=c}},append(){}})
     globalThis.block=(p,c,t)=>{const n=mk(c);n.textContent=t;if(p&&p.children)p.children.push(n);return n}
     const el=FoldSymmetryArt.animate(mk(''),q,{order:shuffle(q.a)})
     const cards=el.children[0].children
     assert.equal(cards.length,4)
     assert.equal(cards.filter(c=>c.classList._c==='overlayCorrect').length,1)
     assert.equal(cards.filter(c=>c.children[1].innerHTML.includes('foldSymmetryHatch')).length,2)
     for(const c of cards)assert(c.children[1].innerHTML.includes('<svg')&&!/NaN|undefined|Infinity/.test(c.children[1].innerHTML))
   }
 }
 assert.equal(corner,400)
}
`,{assert,matches,console})
console.log('2400 symmetry questions, both crease types, rendered reflections and shuffled grading OK')
