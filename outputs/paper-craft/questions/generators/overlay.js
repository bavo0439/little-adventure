// Bit i represents cell i in row-major order. Black stays black on overlap.
const OverlayQuiz=(()=>{
 function register(skill){
   for(let level=1;level<=3;level++)item(skill,'ภาพซ้อน',[],{overlay:true,level})
 }
 function draw(base){
   const side=QuestionConfig.overlaySides[base.level-1]
   const reverse=QuestionSettings.get(base.skill).reversible&&pick([true,false])
   const bits=shuffle(Array.from({length:side*side},(_,i)=>1<<i))
   const size=base.level+1
   const common=bits.splice(0,base.level-1)
   const left=bits.splice(0,size-common.length)
   const right=bits.splice(0,size-common.length)
   const mask=list=>list.reduce((a,b)=>a|b,0)
   const first=mask([...left,...common]),second=mask([...right,...common])
   const result=first|second
   const target=reverse?second:result
   // Swap a required cell for a white one, including in inverse problems.
   const swaps=right.flatMap(out=>bits.map(into=>target^out^into))
   const views=shuffle([target,...shuffle(swaps).slice(0,3)])
   const a=views.map(v=>'ช่องสีดำ '+Array.from({length:side*side},(_,i)=>i+1).filter(n=>v&(1<<(n-1))).join(' '))
   return {...base,side,first,second,result,reverse,views,a,k:views.indexOf(target),
     q:reverse?'ต้องนำภาพใดมาซ้อนกับภาพแรก จึงจะได้ภาพทางขวา':'เมื่อวางสองภาพซ้อนกันพอดี จะได้ภาพใด',
     why:'ช่องที่เป็นสีดำในภาพใดภาพหนึ่งหรือทั้งสองภาพ จะเป็นสีดำเมื่อซ้อนกัน'}
 }
 function valid(q){
   const side=q.side??3
   if(side!==3&&side!==4)return false
   const grid=v=>Number.isInteger(v)&&v>0&&v<2**(side*side)-1
   if(!grid(q.second)||(q.first|q.second)!==q.result||!grid(q.first)||!grid(q.result)||!q.views?.every(grid))return false
   const correct=v=>q.reverse?(q.first|v)===q.result:v===q.result
   return q.views.every((v,i)=>correct(v)===(i===q.k))
 }
 return {register,draw,valid}
})()
