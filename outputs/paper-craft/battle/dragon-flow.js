// The opened final small-island chest is the inventory record. It survives reloads but not a new map.
function hasDragonSword(s){
 if(FreeSail.active)return s.islands.slice(0,-1).some(o=>o.open);
 return s.islands[s.order.at(-1)].open===true
}
function showSwordGift(){
 const dialog=$('swordGift');
 const message='เจ้าได้ดาบปราบมังกรแล้ว! พกดาบไปที่เกาะกะโหลกกันเถอะ';
 dialog.replaceChildren();
 const scene=block(dialog,'captainScene','');
 scene.innerHTML='<img src="art/captain.png" alt="กัปตันโจรสลัด">'+DragonArt.sword;
 const title=document.createElement('h2');
 title.textContent='ได้รับดาบปราบมังกร!';
 dialog.append(title);
 const text=document.createElement('p');
 text.textContent='ดาบใช้ได้ในรอบนี้เท่านั้น';
 dialog.append(text);
 button(dialog,'ฟังอีกครั้ง',()=>speak(message));
 button(dialog,'เก็บไว้',()=>dialog.close());
 dialog.onclose=hush;
 dialog.showModal();
 if(typeof GameSound!=='undefined')GameSound.sword();
 speak(message)
}
function dragonDock(disembark){
 const question='เจ้ามีดาบปราบมังกรหรือยัง';
 const status=hasDragonSword(state)?'มีดาบปราบมังกรแล้ว':'ยังไม่มีดาบ ถ้าขึ้นเกาะตอนนี้จะแพ้ทันที';
 box(question+'\n'+status,[['กลับเรือ'],['🏝️ ยืนยันขึ้นเกาะ',()=>{
   if(hasDragonSword(state))return disembark();
   state.life=0;
   save();hint();
   for(const heart of $('lives').children)heart.classList.add('lost');
   const defeat='เจ้าถูกมังกรพ่นไฟใส่ แพ้แล้ว! ลองใหม่อีกครั้งนะ';
   let timer,cancelDefeat=()=>{};
   function restartMenu(){
     clearTimeout(timer);
     cancelDefeat();
     chooseLevel()
   }
   box(defeat,[['เริ่มเกมใหม่',restartMenu]]);
   gate.insertAdjacentHTML('afterbegin',DragonArt.guardian(true));
   GameSound.flame();
   const delay=GameSound.queueMs?GameSound.queueMs('afterImpactMs'):0;
   if(delay>0&&GameSound.scheduleCue)cancelDefeat=GameSound.scheduleCue(delay,()=>GameSound.result('defeat'));
   else GameSound.result('defeat');
   speak(defeat);
   timer=setTimeout(restartMenu,DragonConfig.restartMs)
 }]]);
 gate.insertAdjacentHTML('afterbegin',DragonArt.guardian(false));
 speakLines([question,status],DragonConfig.speechPauseMs)
}
