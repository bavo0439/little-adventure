function showCoinGift(withSword,coins=ChestConfig.coinReward,score){
 const earned=coins>0;
 const dialog=$('coinGift');
 const message=earned?'พบเหรียญทองจากหีบสมบัติ':'ลองใหม่ในหีบถัดไปนะ';
 const read=()=>speak(FreeSail.active?message+' ได้รับเหรียญทอง'+(coins===1?'หนึ่ง':coins)+'เหรียญ':
   earned?'เจ้าตอบปริศนาถูก '+score+' ข้อ ได้รับเหรียญทอง '+coins+' เหรียญ':
   'ลองใหม่นะ ตอบถูก 4 ข้อได้ 1 เหรียญ ตอบถูก 5 ข้อได้ 2 เหรียญ',[],fairy);
 dialog.innerHTML=GoldCoinArt;
 dialog.querySelector('svg').classList.add('rewardCoin');
 if(!earned)dialog.querySelector('svg').classList.add('missedCoin');
 const fairy=chestFairy(dialog,'gift');
 const title=document.createElement('h2');
 title.id='coinTitle';
 title.textContent=message;
 dialog.append(title);
 block(dialog,'coinTotal',(earned?'+'+coins+' เหรียญ • ':'')+'สะสม '+state.coins+' เหรียญ');
 button(dialog,'ฟังอีกครั้ง',read);
 button(dialog,earned?'เก็บไว้':'ไปต่อ',()=>dialog.close());
 dialog.onclose=()=>{
  hush();
  if(withSword)showSwordGift()
 };
 dialog.showModal();
 if(earned)GameSound.coin();
 read()
}
