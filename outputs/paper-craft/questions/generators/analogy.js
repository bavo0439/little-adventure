const AnalogyQuiz=(()=>{
 const rules=[['line','swap'],['rotate','invert','dot'],['turnDot','swapInk']]
 const reasons={
   line:'เลื่อนเส้นจากขอบมาไว้กลางรูป โดยคงแนวเส้นเดิม',
   swap:'สลับรูปด้านนอกกับรูปด้านใน',
   rotate:'หมุนลูกศรและจุดไปด้วยกัน',
   invert:'สลับส่วนสีดำกับสีขาว โดยไม่เปลี่ยนรูปทรง',
   dot:'ถ้าภาพบนเพิ่มจุด ให้เพิ่มจุดเหมือนกัน ถ้าเอาจุดออก ให้เอาออกเหมือนกัน',
   turnDot:'หมุนทั้งภาพ แล้วสลับจุดทึบกับจุดโปร่ง',
   swapInk:'สลับรูปด้านนอกกับรูปด้านใน แล้วสลับสีดำกับสีขาว'
 }
 const shapes=['circle','box','diamond','tri','hex']
 function register(skill){
   for(let level=1;level<=3;level++)item(skill,'ดูภาพคู่บน แล้วเลือกภาพที่เติมช่องว่างในคู่ล่างให้เข้ากัน',[],{analogy:true,level})
 }
 // Line: shape, orientation, offset. Arrow: quarter turns, side, dot.
 // Nested shapes: outer, inner, ink of outer.
 function transform(rule,[a,b,c],turn){
   switch(rule){
     case 'line':return [a,b,0]
     case 'swap':return [b,a,c]
     case 'invert':return [a,b,1-c]
     case 'swapInk':return [b,a,1-c]
     case 'dot':return [a,b,c?0:1]
     case 'rotate':return [(a+turn)%4,b,c]
     case 'turnDot':return [(a+turn)%4,b,3-c]
   }
 }
 function draw(base,game){
   const decks=game.analogyDecks??={}
   if(!decks[base.level]?.length)decks[base.level]=shuffle(rules[base.level-1])
   const rule=decks[base.level].pop(),turn=pick([1,2,3])
   const [s,t,u,v]=shuffle(shapes),bit=pick([0,1])
   let type,first,last,wrong
   if(rule==='line'){
     type='line'
     const side=pick([-1,1])
     first=[s,bit,side];last=[t,bit,side]
     wrong=[[t,bit,-side],[t,1-bit,0],last]
   }else if(['dot','rotate','turnDot'].includes(rule)){
     type='arrow'
     const [a,b]=shuffle([0,1,2,3]),side=pick([-1,1])
     const dot=rule==='dot'?bit:pick([1,2])
     first=[a,side,dot];last=[b,side,dot]
     const [d,,mark]=transform(rule,last,turn)
     wrong=rule==='dot'?[[b,side,2],[(b+1)%4,side,mark],last]:
       [[d,-side,mark],[(d+1)%4,side,mark],[(d+2)%4,-side,mark]]
   }else{
     type='nested'
     const ink=rule==='swap'?2:bit
     first=[s,t,ink];last=[u,pick([s,t]),ink]
     const [a,b,c]=transform(rule,last,turn)
     wrong=rule==='swap'?[[a,v,c],[v,a,c],last]:[[a,b,1-c],[b,a,c],[b,a,1-c]]
   }
   const answer=transform(rule,last,turn),views=shuffle([answer,...wrong])
   const grid=[first,transform(rule,first,turn),last]
   let why=reasons[rule]
   if(rule==='dot')why=first[2]?'เอาจุดออกโดยให้ลูกศรชี้ทางเดิม':'เพิ่มจุดทึบโดยให้ลูกศรชี้ทางเดิม'
   if(rule==='rotate'||rule==='turnDot')why+=' • '+['','หมุนตามเข็มนาฬิกาหนึ่งในสี่รอบ','หมุนครึ่งรอบ','หมุนทวนเข็มนาฬิกาหนึ่งในสี่รอบ'][turn]
   return {...base,rule,type,turn,grid,views,k:views.indexOf(answer),a:views.map((_,i)=>'ภาพแบบที่ '+(i+1)),why}
 }
 function valid(q){
   if(!q.analogy||!rules[q.level-1]?.includes(q.rule)||q.grid?.length!==3||q.views?.length!==4)return false
   const match=(from,to)=>JSON.stringify(transform(q.rule,from,q.turn))===JSON.stringify(to)
   return match(q.grid[0],q.grid[1])&&q.views.every((v,i)=>match(q.grid[2],v)===(i===q.k))
 }
 return {register,draw,valid}
})()
