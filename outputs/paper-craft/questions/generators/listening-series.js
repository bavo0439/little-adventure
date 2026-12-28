// A story is generated once. Each saved question carries the same narration,
// so a chest resumed midway can still replay it without drawing a new story.
const Listening=(()=>{
 const title='ฟังเรื่องต่อเนื่อง';
 const foods=[
   ['ไข่','ฟอง','ทอด'],['ส้ม','ผล','คั้นน้ำ'],['กล้วย','ผล','ทำขนม'],
   ['มะม่วง','ผล','ปอกให้เพื่อนกิน'],['ขนมปัง','แผ่น','ปิ้ง'],['แอปเปิล','ผล','แบ่งให้เพื่อน']
 ];
 const packs=[
   ['เสื้อ','กางเกง','ตัว','ร่ม','คัน','หมวก'],
   ['สมุด','หนังสือ','เล่ม','กระบอกน้ำ','ใบ','กล่องดินสอ'],
   ['ตุ๊กตาหมี','ตุ๊กตากระต่าย','ตัว','ลูกบอล','ลูก','รถของเล่น']
 ];
 const num=(lo,hi)=>lo+Math.floor(GameRandom.next()*(hi-lo+1));
 function register(skill){
   for(let level=1;level<=3;level++)for(const topic of ['food','pack']){
     item(skill,'',[],{listening:true,topic,level})
   }
 }
 function question(q,answer,why,choices){
   if(!choices)return {q,why,...MathEngine.quiz(answer,'story')};
   const value=String(answer);
   const a=shuffle([value,...shuffle(choices.filter(v=>v!==value)).slice(0,3)]);
   return {q,a,k:a.indexOf(value),why}
 }
 function food(level){
   const [what,unit,action]=pick(foods);
   const {start,bought,subtotal,used,extra,total}=MathEngine.inventory(level);
   const story='ในครัวมี'+what+' '+start+' '+unit+' พ่อซื้อ'+what+'มาเพิ่ม '+bought+' '+unit+' แม่หยิบ'+what+'ไป'+action+' '+used+' '+unit+
     (extra?' จากนั้นคุณยายให้'+what+'เพิ่มอีก '+extra+' '+unit:'');
   const main=question('ตอนนี้ในครัวเหลือ'+what+'ที่ยังไม่ได้ใช้กี่'+unit,total,
     start+' บวก '+bought+' ลบ '+used+(extra?' บวก '+extra:'')+' เท่ากับ '+total);
   const facts=[
     question('พ่อซื้อ'+what+'มาเพิ่มกี่'+unit,bought,'พ่อซื้อมาเพิ่ม '+bought+' '+unit),
     question('แม่หยิบ'+what+'ไป'+action+'กี่'+unit,used,'แม่หยิบไป '+used+' '+unit),
     question('ก่อนพ่อจะซื้อเพิ่ม ในครัวมี'+what+'กี่'+unit,start,'ตอนแรกมี '+start+' '+unit),
     question('หลังพ่อซื้อเพิ่ม แต่ก่อนแม่หยิบไป มี'+what+'กี่'+unit,subtotal,start+' บวก '+bought+' เท่ากับ '+subtotal)
   ];
   if(extra)facts.push(question('คุณยายให้'+what+'เพิ่มกี่'+unit,extra,'คุณยายให้เพิ่ม '+extra+' '+unit));
   return {story,main,facts}
 }
 function pack(level){
   const [x,y,unit,z,zUnit,decoy]=pick(packs);
   const {first,second,take,left,sum,difference}=MathEngine.removal(level);
   const more=left>=second?x:y,less=left>=second?y:x;
   const items=[x,y,z,decoy],amounts=[first,second,1],units=[unit,unit,zUnit];
   // At least one of every type remains, preserving the stack order.
   const order=shuffle([0,1,2]);
   const layers=order.map(i=>items[i]+' '+amounts[i]+' '+units[i]);
   const story='น้องจัดของซ้อนกันในกระเป๋าจากล่างขึ้นบน เริ่มด้วย'+layers[0]+' วาง'+layers[1]+' ทับ แล้ววาง'+layers[2]+' ไว้บนสุด กระเป๋าปิดไม่ได้ จึงดึง'+x+'ออก '+take+' '+unit+' โดยไม่สลับชั้นของที่เหลือ';
   const orderWhy='จากล่างขึ้นบนคือ '+order.map(i=>items[i]).join(' แล้วตามด้วย ');
   const main=question('ตอนนี้มี'+x+'เหลือในกระเป๋ากี่'+unit,left,first+' ลบ '+take+' เท่ากับ '+left);
   const facts=[
     question('ตอนนี้มี'+x+'กับ'+y+'รวมกันกี่'+unit,sum,left+' บวก '+second+' เท่ากับ '+sum),
     question(left===second?'ตอนนี้จำนวน'+x+'กับ'+y+'ต่างกันกี่'+unit:'ตอนนี้มี'+more+'มากกว่า'+less+'กี่'+unit,
      difference,left===second?'มีเท่ากัน จึงต่างกันศูนย์'+unit:Math.max(left,second)+' ลบ '+Math.min(left,second)+' เท่ากับ '+difference),
     question('ของชนิดใดอยู่บนสุดในกระเป๋า',items[order[2]],orderWhy,items),
     question('ของชนิดใดอยู่ล่างสุดในกระเป๋า',items[order[0]],orderWhy,items)
   ];
   return {story,main,facts}
 }
 function series(base,chest=false,size=null){
   const {story,main,facts}=base.topic==='pack'?pack(base.level):food(base.level);
   const count=size??(chest?num(QuestionConfig.storySizes[0],QuestionConfig.storySizes.at(-1)):num(QuestionConfig.listeningPracticeMin,QuestionConfig.practiceSizes.at(-1)));
   const follow=shuffle(facts);
   // Include a spatial question even in a two-question packing set.
   if(base.topic==='pack'&&!follow.slice(0,count-1).some(q=>q.a.some(v=>isNaN(Number(v))))){
     const j=follow.findIndex(q=>q.a.some(v=>isNaN(Number(v))));
     [follow[0],follow[j]]=[follow[j],follow[0]]
   }
   return shuffle([main,...follow.slice(0,count-1)]).map((entry,i)=>({
     ...base,...entry,story,part:i+1,parts:count
   }))
 }
 return {register,series,title}
})();
