function guardianLesson(id){
 pausePlay();
 QuestionSettings.refresh();
 const q=QuestionEngine.generate(lessons[id]),name=teachers[id];
 if(!q)return box('หมวดนี้ปิดอยู่ เปิดระดับโจทย์ได้ใน Advanced',[['กลับเกาะ']]);
 present(q,name+' • '+skills[q.skill],(ok,answer)=>{
   const delay=typeof GameSound!=='undefined'&&GameSound.queueMs?GameSound.queueMs('afterCorrectMs'):0;
   record(q,ok);const bonus=ok?award(delay):'';
   save();hint();
   feedbackCard(ok?'เก่งมาก กัปตันน้อย! ⭐'+bonus:'คำตอบคือ '+answer+'\n'+(q.why||advice[q.skill]),[['กลับเกาะ']],q,ok,ok);
   guardian(id);speak(ok?'เก่งมาก กัปตันน้อย':'ลองใหม่ได้เสมอนะ')
 },null,id)
}
