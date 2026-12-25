// Grid rows run from the orange front edge towards the back.
const TopViewQuiz=(()=>{
 const key=JSON.stringify
 function register(skill){
   for(let level=1;level<=3;level++)item(skill,'มองจากด้านบนตรง ๆ จะเห็นภาพใด',[],{topView:true,level})
 }
 const {blocks,border,fits,connected,normalize}=CubeStacks
 function object(kind,level){
   const left=pick([0,1]),back=pick([0,1])
   return {kind,left,back,detail:level===1?0:pick([1,2]),color:pick([0,1,2])}
 }
 function project(model){
   if(model.kind==='blocks')return normalize(model.stacks.map(([x,y,h,marked])=>[x,y,marked]))
   const {left,back,detail}=model
   return {left,back,detail}
 }
 function alternatives(model,answer){
   if(model.kind!=='blocks'){
     const {left,back,detail}=answer
     return [{left:1-left,back,detail},{left,back:1-back,detail:(detail+1)%3},
       {left:1-left,back:1-back,detail:(detail+2)%3}]
   }
   const mark=answer.findIndex(p=>p[2]),other=pick(answer.filter(p=>!p[2]))
   const moved=answer.map(p=>[p[0],p[1],p===other])
   const extra=pick(border(answer).filter(p=>fits([...answer,p],4)))
   const more=normalize([...answer,[...extra,false]])
   const less=pick(answer.map((_,i)=>i).filter(i=>i!==mark&&connected(answer.filter((_,j)=>i!==j))))
   // In a connected grid at least two cells can be removed without splitting it.
   return [moved,more,normalize(answer.filter((_,i)=>i!==less))]
 }
 function describe(model,v){
   if(model.kind==='blocks'){
     const [x,y]=v.find(p=>p[2])
     return v.length+' ช่อง จุดสีน้ำเงินคอลัมน์ '+(x+1)+' จากซ้าย แถว '+(y+1)+' จากด้านหน้า'
   }
   return (model.kind==='house'?'ปล่องไฟ':'สัญลักษณ์')+(v.left?'ซ้าย':'ขวา')+(v.back?'ด้านหลัง':'ด้านหน้า')+
     (model.kind==='house'?' หน้าต่างหลังคา ':' แถบสี ')+v.detail+' ช่อง'
 }
 function draw(base,game){
   if(!game.topViewDeck?.length)game.topViewDeck=shuffle(['blocks','blocks','house','board'])
   const kind=game.topViewDeck.pop()
   const model=kind==='blocks'?blocks(base.level):object(kind,base.level)
   const answer=project(model),views=shuffle([answer,...alternatives(model,answer)])
   const why=kind==='blocks'?'กล่องที่ซ้อนกันจะเห็นเพียงช่องบนสุด':
     kind==='house'?'มองจากด้านบนจะเห็นหลังคาและปล่องไฟ ประตูด้านหน้าถูกหลังคาบัง':
     'ดูตำแหน่งสัญลักษณ์บนแผ่นสเกตบอร์ด แล้วนับแถบสีที่ปลายอีกด้าน'
   return {...base,model,views,a:views.map(v=>describe(model,v)),k:views.indexOf(answer),
     why:why+' • '+describe(model,answer)}
 }
 function valid(q){
   if(!q.model||!Array.isArray(q.views))return false
   const target=key(project(q.model))
   return q.views.every((v,i)=>(key(v)===target)===(i===q.k))
 }
 return {register,draw,project,valid}
})()
