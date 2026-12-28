const BoxCountQuiz=(()=>{
 function register(skill){
   for(let level=1;level<=3;level++)item(skill,'มีกล่องทั้งหมดกี่กล่อง',[],{boxCount:true,level})
 }
 function scene(level,blackCount){
   const model=CubeStacks.blocks(level)
   model.countMode=blackCount?'touching':'total'
   const marked=shuffle(model.stacks.slice()).slice(0,blackCount)
   for(const p of model.stacks)p[3]=marked.includes(p)
   return model
 }
 const count=CubeStacks.count
 function draw(base,game){
   if(!game.boxCountDeck?.length)game.boxCountDeck=shuffle([true,false])
   const touching=game.boxCountDeck.pop()
   const blackCount=touching?pick(QuestionConfig.boxCount.blackCounts[base.level-1]):0
   const model=scene(base.level,blackCount),target=count(model)
   const q=touching?'มีกล่องสีอ่อนกี่กล่องที่มีด้านแนบกับกล่องสีดำ ให้นับแต่ละกล่องครั้งเดียว':'มีกล่องทั้งหมดกี่กล่อง รวมกล่องที่ถูกบังด้วย'
   const why=touching?'นับเฉพาะด้านที่แนบกัน รวมด้านใต้ นับแต่ละกล่องครั้งเดียว':
     'นับจากชั้นล่างขึ้นไป '+Array.from({length:Math.max(...model.stacks.map(p=>p[2]))},(_,i)=>model.stacks.filter(p=>p[2]>i).length).join(' + ')
   return {...base,q,model,target,why:why+' ได้ '+target+' กล่อง',reverse:false,
     ...MathChoices.quiz(target,{min:1,max:touching?5*blackCount:target+3,radius:4})}
 }
 function reverse(base){
   const {model,target}=base,touching=model.countMode==='touching'
   const q=touching?'ภาพใดมีกล่องสีอ่อน '+target+' กล่องที่มีด้านแนบกับกล่องสีดำ':
     'ภาพใดมีกล่องทั้งหมด '+target+' กล่อง รวมกล่องที่ถูกบังด้วย'
   const blackCount=model.stacks.filter(p=>p[3]).length
   const views=[model],seen=new Set([JSON.stringify(model)])
   for(let attempt=0;attempt<QuestionConfig.boxCount.viewAttempts&&views.length<4;attempt++){
     const candidate=scene(base.level,blackCount),key=JSON.stringify(candidate)
     if(seen.has(key)||count(candidate)===target)continue
     seen.add(key)
     views.push(candidate)
   }
   if(views.length<4)return base
   const choices=shuffle(views)
   return {...base,q,reverse:true,views:choices,k:choices.indexOf(model),
     a:choices.map(m=>'ภาพกล่อง '+m.stacks.map(([x,y,h,marked])=>
       'แถว '+(y+1)+' ช่อง '+(x+1)+' สูง '+h+(marked?' บนสุดสีดำ':'')).join(' '))}
 }
 function valid(q){
   const check=m=>m?.kind==='blocks'&&['total','touching'].includes(m.countMode)&&
     Array.isArray(m.stacks)&&m.stacks.length>0&&m.stacks.every(p=>Array.isArray(p)&&Number.isInteger(p[2])&&p[2]>0)&&
     m.stacks.some(p=>p[3])===(m.countMode==='touching')
   if(!check(q.model)||q.target!==count(q.model))return false
   if(!q.reverse)return q.a.every((v,i)=>(Number(v)===q.target)===(i===q.k))
   return Array.isArray(q.views)&&JSON.stringify(q.views[q.k])===JSON.stringify(q.model)&&
     q.views.every((m,i)=>check(m)&&m.countMode===q.model.countMode&&(count(m)===q.target)===(i===q.k))
 }
 return {register,draw,reverse,valid}
})()
