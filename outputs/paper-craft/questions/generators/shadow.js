// Keep similar profiles in separate questions. No art or DOM in saved questions.
const ShadowQuiz=(()=>{
 const families=[
   {whale:'วาฬ',shark:'ฉลาม',dolphin:'โลมา',clownfish:'ปลาการ์ตูน'},
   {chicken:'ไก่',cow:'วัว'}, {owl:'นกฮูก',cat:'แมว',fox:'จิ้งจอก'},
   {crab:'ปู',spider:'แมงมุม'}, {butterfly:'ผีเสื้อ',dragonfly:'แมลงปอ',bat:'ค้างคาว'},
   {bee:'ผึ้ง',snail:'หอยทาก'}, {octopus:'หมึกสาย'}, {elephant:'ช้าง'}, {lion:'สิงโต'}
 ]
 const names=Object.assign({},...families)
 const prompt=negative=>negative?'สัตว์ตัวใดไม่อยู่ในภาพ':'สัตว์ตัวใดอยู่ในภาพ'
 function register(skill){
   for(let level=1;level<=3;level++)item(skill,prompt(false),[],{level})
 }
 function draw(base,game){
   const {level,skill}=base
   let negation=false
   if(QuestionSettings.get(skill).negation){
     if(!game.shadowModes?.length)game.shadowModes=shuffle([true,false])
     negation=game.shadowModes.pop()
   }
   // Four choices require three visible animals for a unique absent answer.
   const n=Math.max(negation?3:2,level+1)
   const pool=shuffle(families).map(group=>pick(Object.keys(group)))
   const present=pool.slice(0,n)
   const target=negation?pool[n]:present[0]
   const choices=shuffle([target,...(negation?present.slice(0,3):pool.slice(n,n+3))])
   const gap=QuestionConfig.shadow.gap[level]
   const shadow=shuffle(present).map((id,i)=>({
     id,x:225+(i-(n-1)/2)*gap+pick([-3,0,3]),
     y:(i%2?106:82)+pick([-3,0,3]),size:level===1?146:pick([138,142,146])
   })).sort((a,b)=>a.y-b.y)
   return {...base,q:prompt(negation),negation,shadow,choices,
     a:choices.map(id=>names[id]),k:choices.indexOf(target),
     why:'ในภาพมี '+shadow.map(p=>names[p.id]).join(' และ ')+' จึงตอบ '+names[target]}
 }
 function valid(q){
   if(typeof q.negation!=='boolean'||q.q!==prompt(q.negation)||!Array.isArray(q.shadow)||
      !Array.isArray(q.choices)||q.choices.length!==4||
      q.shadow.length!==Math.max(q.negation?3:2,q.level+1))return false
   const ids=new Set()
   for(const p of q.shadow){
     if(!p||!names[p.id]||ids.has(p.id)||![p.x,p.y,p.size].every(Number.isFinite)||
       p.size<=0||p.x<p.size/2||p.x>450-p.size/2||p.y<p.size/2||p.y>184-p.size/2)return false
     ids.add(p.id)
   }
   return q.choices.every((id,i)=>names[id]===q.a[i]&&(ids.has(id)!==q.negation)===(i===q.k))
 }
 return {register,draw,valid}
})()
