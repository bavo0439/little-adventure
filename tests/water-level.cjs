const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const source=require('./load-questions.cjs')()+['art/water-level','ui/quiz-ui'].map(f=>fs.readFileSync('outputs/paper-craft/'+f+'.js','utf8')).join('\n')
vm.runInNewContext(source+`
const state={crew:{log:{},round:1,history:[]}}, id=Skill.waterChange
function block(parent,cls,text){return {innerHTML:'',text}}
GameRandom.reset(55)
const tubeAnglesSeen=new Set(),leftSeen=new Set(),rightSeen=new Set()
const widths=new Set(),radii=new Set(),armModes=new Set()
const shortSides=new Set()
const mixCases=new Set()
const drains=new Set()
const pairedForms=new Set()
const overflowPatterns=new Set()
const tasteCases=new Set()
let nearRim=0
assert.equal(QuestionSettings.global[id].negationSupport,false)
assert.equal(QuestionSettings.report().find(row=>row.category===skills[id]).negationSupport,false)
for(const rev of [true,false])for(const neg of [true,false]){
 QuestionSettings.setReverse(id,rev)
 QuestionSettings.setNegation(id,neg)
 const modes=new Set(),seen=new Set()
 for(const difficulty of ['easy','normal','hard'])for(let i=0;i<800;i++){
   const q=JSON.parse(JSON.stringify(QuestionEngine.generate({category:WaterLevelQuiz.categories[i%4],difficulty})))
   assert(q.waterLevel&&QuestionValidator.valid(q)&&hasImageChoices(q))
   assert(!QuestionValidator.valid({...q,k:(q.k+1)%4}))
   assert(!q.reverse||rev)
   assert.equal(q.negation,false)
   seen.add(difficulty+':'+(q.kind||'marble'))
   assert.equal(q.skill,WaterLevelQuiz.categories[i%4])
   assert(Object.entries(QuestionConfig.waterLevel.scenarios).some(([name,kinds])=>Skill[name]===q.skill&&kinds.includes(q.kind||'marble')))
   if(q.kind==='mix')assert.equal(q.mixMode==='level',q.skill===Skill.waterChange)
   if(q.kind==='sour')assert(q.q.includes('เปรี้ยว'))
   if(q.skill===Skill.concentration){
     const varying=['width','water','spoons'].filter(key=>{
       const count=new Set(q.views.map(v=>v[key])).size
       assert(count===1||count===4)
       return count===4
     })
     assert.equal(varying.length,q.level)
     tasteCases.add([q.kind,q.high,...varying].join())
     const ratios=q.views.map(v=>v.spoons/(v.width*v.water)).sort((a,b)=>a-b)
     for(let j=1;j<4;j++)assert(ratios[j]/ratios[j-1]+1e-9>=(q.level===1?1.2:1.5))
     if(q.level>1)assert.equal(new Set(q.views.map(v=>v.width*v.water)).size,4)
       const best=q.views[q.k]
       for(const v of q.views)if(v!==best){
         const diff=best.spoons*v.width*v.water-v.spoons*best.width*best.water
         assert(q.high?diff>0:diff<0)
       }
   }
   const images=q.views.map((v,i)=>WaterLevelArt.choice(q,i))
   if(q.skill===Skill.concentration)for(const svg of images)assert.equal(svg.includes('stroke-opacity=".5"'),q.level===3)
   assert.equal(new Set(images).size,4)
   assert(images.every(svg=>! /NaN|undefined|Infinity/.test(svg)))
   const solved=WaterLevelArt.render({},q).innerHTML
   assert(solved.includes('<svg')&&! /NaN|undefined|Infinity/.test(solved))
   if(q.kind){
     if(q.kind==='mix'){
       const full=QuestionConfig.waterLevel.divisions
       const sized=!!q.views[0].leftWidth
       mixCases.add(difficulty+':'+q.mixMode+(sized?q.views[0].right===0?'Empty':'Sized':''))
       if(q.mixMode!=='level'){
         const changes=['leftWidth','rightHeight','left'].filter(key=>{
           const size=new Set(q.views.map(v=>v[key])).size
           assert(size===1||size===4)
           return size===4
         })
         assert.equal(changes.length,q.level)
         for(const key of ['rightWidth','leftHeight','right'])assert.equal(new Set(q.views.map(v=>v[key])).size,1)
         for(const svg of images)assert.equal(svg.includes('stroke-opacity=".5"'),q.level===3)
         overflowPatterns.add([q.mixMode,q.views[0].right===0,...changes].join())
         const spill=q.mixMode==='spill'
         const extra=q.views.map(v=>{
           if(!sized)return v.left+v.right-full
           assert(v.left>0&&v.left<v.leftHeight&&v.right>=0&&v.right<v.rightHeight)
           return v.left*v.leftWidth-(v.rightHeight-v.right)*v.rightWidth
         })
         const correct=extra.map(n=>(n>0)===spill)
         assert.equal(correct.filter(Boolean).length,1)
         assert(correct[q.k])
         assert.equal(solved.includes('M9 43'),spill)
         assert(q.q.includes(spill?'น้ำล้น':'น้ำไม่ล้น'))
         for(const a of shuffle(q.a))assert.equal(QuestionEngine.grade(q,a).ok,correct[q.a.indexOf(a)])
         if(extra[q.k]===0){
           assert(!spill&&q.why.includes('เต็มพอดี'))
           mixCases.add(sized?'exactSized':'exact')
         }
         continue
       }
     }
     const scores=q.views.map(v=>{
       switch(q.kind){
         case 'salt':case 'sugar':case 'sour':return v.spoons/(v.water*(v.width??1))
         case 'mix':return v.left+v.right
         case 'hole':{
           assert.equal(q.skill,Skill.waterLevel)
           if(v.form==='tank'){
             const svg=images[q.views.indexOf(v)]
             assert(svg.includes('#f7a544')&&svg.includes('#e32824'))
             assert.equal(v.fill,1)
             assert(Math.abs(v.angle)>=QuestionConfig.waterLevel.drainTiltMin)
             const [body,water]=Array.from(svg.matchAll(/<polygon points="([^"]+)"/g),m=>m[1])
             assert.equal(body,water)
             const t=v.angle*Math.PI/180
             const height=(100*v.position-51)*Math.cos(t)-46*v.side*Math.sin(t)
             assert(Math.abs(height-v.hole)<1e-7)
             assert(svg.includes('cy="'+(97-v.hole)+'"'))
             if(v===q.views[q.k])assert(solved.includes(' '+(-v.hole)+'H'))
             return height
           }
           const t=Math.abs(v.angle)*Math.PI/180,r=v.width/2
           const top=v.form==='kettle'?r*.68:r
           const base=v.form==='tube'?r*(1-Math.cos(t)):(v.form==='cup'?r*.58:v.form==='kettle'?r*.82:r)*Math.sin(t)
           const rim=v.height*Math.cos(t)-top*Math.sin(t)+base
           assert(Math.abs(rim-v.water)<1e-7)
           const svg=images[q.views.indexOf(v)]
           assert(svg.includes('fill="none" stroke="#e32824"'))
           assert(!svg.includes('d=""'))
           const hole=-Number(svg.match(/<circle cx="[^"]+" cy="([^"]+)"/)[1])
           assert.equal(hole,v.hole)
           return Math.min(rim,hole)
         }
         case 'shape':{
           const h=WaterLevelQuiz.measure(q.kind,v)
           const width=v.bottom+(v.rim-v.bottom)*h/QuestionConfig.waterLevel.divisions
           assert(Math.abs(h*(v.bottom+width)/2-v.area)<1e-8)
           return h
         }
         case 'tube':return v.tiltSurface?Math.abs(v.angle)||1:v.tallRise||Math.abs((v.water+v.offset)-(v.water-v.offset))
         case 'tubePour':return v.tallRise||Math.abs(v.offset)||Math.abs(v.water-Math.min(v.left,v.right))
         case 'tank':case 'tilt':return Math.abs(v.surface)
         case 'transfer':return Math.abs(v.water*v.from/v.to-v.answer)
       }
     })
     const exact=['tilt','tank','tube','tubePour','transfer'].includes(q.kind)
     if(q.kind==='tubePour'){
       const promptSvg=WaterLevelArt.prompt(q)
       assert(promptSvg.includes('<svg')&&!/NaN|undefined|Infinity/.test(promptSvg))
       assert.equal(q.startWater===q.short,q.atRim)
       assert(q.atRim?q.startWater===q.short:q.startWater<q.short)
     }
     if(q.kind==='transfer'){
       for(const [i,v] of q.views.entries()){
         assert.equal(v.to>v.from?v.answer<v.water:v.answer>v.water,i===q.k)
       }
     }
     if(q.kind==='tube'){
       const first=q.views[0]
       const short=Math.min(first.left,first.right),cfg=QuestionConfig.waterLevel
       const atRim=cfg.tubeShortArms.includes(short)
       if(atRim){
         nearRim++
         shortSides.add(first.left===short?'left':'right')
         assert.equal(q.views.filter(v=>v.tallRise>0).length,1)
         const rad=first.angle*Math.PI/180,tan=Math.tan(rad)
         const xShort=first.left===short?[-first.outer,-first.inner]:[first.inner,first.outer]
         const shortMax=Math.max(...xShort.map(x=>x*tan))
         assert(Math.abs(first.water-(short-cfg.tubeRimGap-shortMax))<1e-7)
       }
       armModes.add(first.left===first.right)
       widths.add(first.outer-first.inner);radii.add(first.inner)
       assert(q.views.every(v=>['angle','inner','outer','left','right','water'].every(key=>v[key]===first[key])))
       if(first.angle!==0)assert.equal(q.views.filter(v=>v.tiltSurface).length,1)
       for(const [i,v] of q.views.entries()){
         tubeAnglesSeen.add(v.angle);leftSeen.add(v.left);rightSeen.add(v.right)
         const path=images[i].match(/stroke="#127fae" stroke-width="3" d="([^"]+)"/)[1]
         if(v.tiltSurface){
           assert.notEqual(i,q.k)
           assert(v.angle!==0&&path.includes('L'))
           const [x1,y1,x2,y2,x3,y3,x4,y4]=path.slice(1).split(/[ML,]/).map(Number)
           const rad=v.angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad)
           const {outer:r,inner}=v,gap=QuestionConfig.waterLevel.tubeClearance
           for(const [x,y,wall,height] of [[x1,y1,-r,v.left],[x2,y2,-inner,v.left],[x3,y3,inner,v.right],[x4,y4,r,v.right]]){
             assert(Math.abs(x*c+y*s-wall)<1e-7)
             const depth=x*s-y*c
             assert(Math.abs(depth-v.water)<1e-7)
             const clearance=atRim&&height===short?cfg.tubeRimGap:gap
             assert(depth>=gap-1e-7&&depth<=height-clearance+1e-7)
           }
           continue
         }
         const [x1,y1,x2,x3,y2,x4]=path.slice(1).split(/[MH,]/).map(Number)
         assert.equal(y1===y2,i===q.k)
         const rad=v.angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad)
         const {outer:r,inner}=v,gap=QuestionConfig.waterLevel.tubeClearance
         for(const [x,y,wall,height] of [[x1,y1,-r,v.left],[x2,y1,-inner,v.left],[x3,y2,inner,v.right],[x4,y2,r,v.right]]){
           assert(Math.abs(x*c+y*s-wall)<1e-7)
           const depth=x*s-y*c
           const clearance=atRim&&height===short?cfg.tubeRimGap:gap
           assert(depth>=gap-1e-7&&depth<=height-clearance+1e-7)
         }
         if(v.tallRise){
           const shortLeft=v.left<v.right
           assert(Math.abs((shortLeft?y1:y2)+v.water*c)<1e-7)
           assert(Math.abs((shortLeft?y2:y1)+(v.water+v.tallRise)*c)<1e-7)
           assert(v.tallRise>0)
         }else assert(Math.abs((y1+y2)/2+v.water*c)<1e-7)
       }
     }
     if(q.kind==='tank'||q.kind==='tilt'){
       const a=q.views[0].angle
       const wallAngle=Math.abs(a)>90?a-180*Math.sign(a):a
       assert.equal(q.views.filter(v=>v.surface===wallAngle).length,1)
       for(const [i,svg] of images.entries()){
         const v=q.views[i]
         assert.equal(svg.includes('#f7a544'),v.form!=='glass')
         const areas=Array.from(svg.matchAll(/<polygon points="([^"]+)"/g),m=>{
           const points=m[1].split(' ').map(p=>p.split(',').map(Number))
           return Math.abs(points.reduce((sum,[x,y],j)=>{
             const [u,w]=points[(j+1)%points.length]
             return sum+(x-u)*(y+w)
           },0))/2
         })
         assert(Math.abs(areas[1]/areas[0]-v.fill)<.0001)
       }
     }
     const target=exact?0:(q.high?Math.max:Math.min)(...scores)
     assert.equal(scores.filter(n=>n===target).length,1)
     if(q.kind==='hole'){
       const paired=!!q.views[0].second
       for(const [i,v] of q.views.entries()){
         const rings=[...images[i].matchAll(/<circle cx="([^"]+)" cy="([^"]+)"/g)]
         assert.equal(rings.length,paired?2:1)
         if(!paired)continue
         pairedForms.add(v.form)
         assert.equal(v.second.side,-v.side)
         assert(v.second.hole-v.hole>=QuestionConfig.waterLevel.holeSeparation)
         assert.equal(scores[i],v.hole)
         const heights=rings.map(m=>(v.form==='tank'?97:0)-Number(m[2]))
         assert(Math.abs(Math.min(...heights)-scores[i])<1e-7)
         assert(Math.abs(Math.max(...heights)-v.second.hole)<1e-7)
       }
       for(const key of ['form','width','height','angle','water'])assert.equal(new Set(q.views.map(v=>v[key])).size,1)
       assert.equal(new Set(images.map(svg=>svg.replace(/<circle [^>]+>/g,''))).size,1)
       for(const v of q.views)drains.add([v.form,Math.sign(v.angle),v.hole>v.water].join())
       const sorted=scores.slice().sort((a,b)=>a-b)
       for(let j=1;j<4;j++)assert(sorted[j]-sorted[j-1]>=QuestionConfig.waterLevel.holeGap[q.level-1])
     }else if(!exact)assert(scores.every(n=>n>0&&n<QuestionConfig.waterLevel.divisions))
     for(const a of shuffle(q.a))assert.equal(QuestionEngine.grade(q,a).ok,scores[q.a.indexOf(a)]===target)
     continue
   }
   modes.add([q.reverse,q.negation,q.high,q.remove,q.size].join())
   const levels=q.views.map(v=>{
     assert(q.size?v.n===1:v.r===q.views[0].r)
     const change=4*Math.PI*v.r**3*v.n/3/(Math.PI*(v.w/2)**2)
     return v.base+change*(q.remove?-1:1)*(q.reverse?-1:1)
   })
   const target=(q.high?Math.max:Math.min)(...levels)
   assert.equal(levels.filter(v=>v===target).length,1)
   const solvedRects=[...solved.matchAll(/<rect x="[^"]+" y="([^"]+)" width="[^"]+" height="([^"]+)" fill="#93dcf5"\\/>/g)]
   assert.equal(solvedRects.length,2)
   const bestView=q.views[q.k],shownLevel=Number(solvedRects[1][2]),current=q.remove!==q.reverse
   assert(shownLevel>0&&shownLevel<bestView.h)
   assert(current?shownLevel<bestView.base:shownLevel>bestView.base)
   assert(Math.abs(shownLevel-bestView.base)>=Math.abs(levels[q.k]-bestView.base)-1e-7)
   for(const a of shuffle(q.a))assert.equal(QuestionEngine.grade(q,a).ok,levels[q.a.indexOf(a)]===target)
 }
 assert.equal(modes.size,8*(rev?2:1))
 for(const kind of Object.values(QuestionConfig.waterLevel.scenarios).flat())for(const difficulty of ['easy','normal','hard'])assert(seen.has(difficulty+':'+kind))
}
for(const angle of QuestionConfig.waterLevel.tubeAngles)assert(tubeAnglesSeen.has(angle)&&tubeAnglesSeen.has(-angle))
for(const length of QuestionConfig.waterLevel.tubeArms)assert(leftSeen.has(length)&&rightSeen.has(length))
assert.equal(armModes.size,2)
assert.equal(shortSides.size,2)
for(const form of QuestionConfig.waterLevel.holeForms){
 assert(pairedForms.has(form))
 for(const sign of form==='tank'?[-1,1]:[-1,0,1])assert(drains.has([form,sign,false].join()))
}
assert.equal(tasteCases.size,42)
for(const mode of QuestionConfig.waterLevel.mixModes)for(const difficulty of ['easy','normal','hard'])assert(mixCases.has(difficulty+':'+mode))
assert(mixCases.has('exactSized'))
assert.equal(overflowPatterns.size,28)
assert.equal(nearRim,100)
for(const width of QuestionConfig.waterLevel.tubeWidths)assert(widths.has(width))
for(const radius of QuestionConfig.waterLevel.tubeInnerRadii)assert(radii.has(radius))
`,{assert,console})
console.log('9600 water level questions passed')
