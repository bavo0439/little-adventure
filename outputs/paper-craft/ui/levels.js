function chooseLevel(canResume=false){
 GameSound.stopMusic();
 box(BossScene.preview?'ฝึกสู้มังกร • เลือกระดับ':'เลือกระดับความยาก',[]);
 gate.classList.add('book');
 if(canResume)block(gate,'total','เลือกระดับเพื่อเริ่มเกมใหม่ ดาว เหรียญ และของสะสมจะยังอยู่');
 const list=block(gate,'levelList','');
 for(const [id,level] of Object.entries(levels)){
   const selected=id===(state?.difficulty??'normal');
   const b=button(list,(selected?'✅ ':'⛵ ')+level.name,()=>{
     gate.close();
     if(state)restart(id);
     else {state=fresh(id);init()}
   });
   if(selected)b.classList.add('currentLevel');
   const rule=FireMath.rules[id];
   block(b,'levelDetail',BossScene.preview?level.max+' หัวใจ • '+rule.choices+' ตัวเลือก • '+rule.seconds+(rule.extra?' หรือ '+(rule.seconds+rule.extra):'')+' วินาที':level.smallIslands+' เกาะเล็ก • เริ่ม '+level.max+' หัวใจ • '+(level.heal?'เปิดหีบได้คืน 1 ดวง (สูงสุด 5)':'เปิดหีบไม่ได้หัวใจคืน'))
 }
 if(BossScene.preview&&!canResume)menuBack(Advanced.fromBoss);
 else{
   if(!BossScene.preview)Advanced.shortcut(canResume?'levels':'start');
   if(canResume)menuBack()
 }
 Offline.panel()
}
