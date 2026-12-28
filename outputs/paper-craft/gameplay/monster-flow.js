function enter(i){
 const o=state.islands[i];
 function disembark(){
   BossScene.enterIsland(i);
   o.visited=true;land={...o,i};state.ashore=i;save();
   nodes[i].append(kid);kid.removeAttribute('visibility');const pier=Archipelago.pier(o);px=pier.end.x;py=pier.end.y;at(kid,px,py);
   ship.style.pointerEvents='all';$('fog').style.display='none';camera();hint();walk(pier.foot.x,pier.foot.y)
 }
 if(FreeSail.active)return disembark();
 if(i===skullIndex(state)){
   if(state.ashore===skullIndex(state)&&hasDragonSword(state))return disembark();
   return dragonDock(disembark)
 }
 if(o.departed){
   const stage=state.order.indexOf(i)+1;
   if(stage===state.n){state.ready=true;save();hint()}
   return showClue(stage)
 }
 if(o.directionPassed||(o.visited&&state.ashore===i))return disembark();
 const monster=state.teacher[i],greeting='เจ้าได้คำใบ้มาหรือยัง';
 box(greeting,[['ยัง'],['มีแล้ว',()=>{
 if(!state.ready||i!==(state.order[state.n]??skullIndex(state))){
 const reminder='ยังขึ้นเกาะนี้ไม่ได้ ลองดูคำใบ้อีกครั้งนะ';box(reminder,[['กลับเรือ']]);guardian(monster);speak(reminder);return
 }

 if(VoyageClues.directionIndex(state)>=0)return directionEncounter(o,monster,disembark)
 // Keep the saved clue order, but use current wording even for older saves.
 const saved=state.pics[state.n];
 const sky=VoyageClues.riddle(state);
 const legacy=Array.isArray(saved);
 const [,,q,...a]=sky??(legacy?(legacyPictures.find(item=>item[1]===saved[1])??saved):
   [null,null,'คำใบ้ที่ได้มา'+objects[saved][1],...objects[saved].slice(2,6)]);
 quiz({q,a,k:0,commaPause:sky&&state.n>0?VoyageConfig.phraseMs:0},'',(ok)=>{
 if(ok){
   disembark();speak('เก่งมาก กัปตันน้อย');return
 }
 o.mistakes=(o.mistakes||0)+1;
 state.ready=false;state.life--;save();hint();
 $('lives').children[state.life].classList.add('lost');
 const msg='ข้าขอหัวใจของเจ้าไป 1 ดวง จงไปหาคำใบ้แล้วค่อยกลับมาหาข้า';
 const guide=sky&&state.n>0?'ลองนึกว่าคำใบ้ปริศนาบอกทิศไหน แล้วหันตัวให้ด้านที่โจทย์บอกตรงกับทิศนั้น':sky?'ลองนึกถึงภาพคำใบ้ที่ได้รับ ถ้าเป็นดาว ให้ดูว่าลูกศรชี้ไปทางไหน':legacy?['นึกถึงอวัยวะที่ช่วยให้หายใจในน้ำ','นึกถึงสิ่งที่กางออกเมื่อบิน','ลองนึกเสียงของสัตว์เลี้ยงตัวนี้','ลองนับล้อหน้าและล้อหลัง','ลองหาของที่เติบโตบนต้นไม้','นึกถึงสิ่งที่ตกลงมาจากเมฆ'][legacyPictures.findIndex(p=>p[1]===saved[1])]:objects[saved][6];
 const review=o.mistakes>1?'\nคำตอบคือ '+a[0]:'';
 box(msg+'\n🦜 '+guide+review,[['ตกลง',()=>{if(!state.life)showLoss()}]]);
 guardian(monster);speak(msg+' ... '+guide+(review?' ... คำตอบคือ '+a[0]:''))
 });
 guardian(monster,true)
 }]]);
 guardian(monster,false,true);speak(greeting)
}
