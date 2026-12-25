// Bit 0 reverses left/right. Bit 1 reverses top/bottom.
// Keep these IDs stable: unfinished chests store the subject and transforms.
const ReflectionQuiz=(()=>{
 const names=['เป็ด','เรือใบ','รถไฟ','วาฬ','รองเท้าบูต','นก','เข็มทิศ','เตารีด','ป้ายเลี้ยว','เห็ดบนตอไม้','หอยทาก','ร่มด้ามโค้ง'];
 const labels=['หันขวา ตั้งตรง','หันซ้าย ตั้งตรง','หันขวา กลับหัว','หันซ้าย กลับหัว'];
 const corners=['ขวาบน','ซ้ายบน','ขวาล่าง','ซ้ายล่าง'];
 const hints=['','ภาพในกระจกสลับซ้ายกับขวา ส่วนบนและล่างยังอยู่ที่เดิม','เงาในน้ำสลับบนกับล่าง ส่วนซ้ายและขวายังอยู่ที่เดิม'];
 function register(skill,axis){
   for(let level=1;level<=3;level++){
     const q=axis===1?'ภาพในกระจกจะเป็นรูปใด':'เงาที่สะท้อนในน้ำจะเป็นรูปใด';
     item(skill,q,labels,{axis,level,why:hints[axis],k:axis})
   }
 }
 function deck(){
   return shuffle(names.map((_,subject)=>({subject,face:pick([0,1]),corner:pick([0,1,2,3]),color:pick([0,1,2,3])})))
 }
 function start(){return {1:deck(),2:deck()}}
 function draw(base,game){
   const axis=base.axis;
   const queues=game.reflections??=start();
   if(!queues[axis].length)queues[axis]=deck();
   return question(base,queues[axis].pop())
 }
 const missing=['ไม่มีปีก','ไม่มีธง','ล้อหายหนึ่งล้อ','ไม่มีครีบข้าง','ไม่มีจุดกลม','ไม่มีปีก','ไม่มีห่วง','ไม่มีสายไฟ','ไม่มีลูกศรเลี้ยว','ไม่มีเห็ด','ไม่มีลายก้นหอย','ไม่มีด้ามงอ'];
 function question(base,scene){
   const axis=base.axis;
   const {subject,face,corner}=scene;
   // A near miss preserves the orientation but omits a visible feature.
   const variants=[0,1,2,3].map(mask=>({pose:face^mask,star:corner^mask}));
   const slot=pick([0,3]);
   variants[slot]={...variants[axis],missing:true};

   const a=variants.map(v=>names[subject]+labels[v.pose]+(base.level>1?' ดาวอยู่'+corners[v.star]:'')+(v.missing?' '+missing[subject]:''));
   return {...base,scene,variants,a,k:axis}
 }
 function reverse(q){
   // Reflection is its own inverse. Keep the shared source scene intact.
   const variants=q.variants.map(v=>({...v,pose:v.pose^q.axis,star:v.star^q.axis}));
   const a=variants.map(v=>names[q.scene.subject]+labels[v.pose]+(q.level>1?' ดาวอยู่'+corners[v.star]:'')+
     (v.missing?' '+missing[q.scene.subject]:''));
   return {...q,a,variants,reverse:true,q:q.axis===1?'ถ้าเห็นภาพในกระจกแบบนี้ ภาพจริงคือข้อใด':'ถ้าเห็นเงาในน้ำแบบนี้ ภาพจริงคือข้อใด'}
 }
 return {register,start,draw,question,reverse}
})();
