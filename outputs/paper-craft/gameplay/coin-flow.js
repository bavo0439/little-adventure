function showCoinGift(withSword,earned=true){
 const dialog=$('coinGift');
 const message=earned?'พบเหรียญทองจากหีบสมบัติ':'ลองใหม่ในหีบถัดไปนะ';
 const read=()=>speak(FreeSail.active?message+' ได้รับเหรียญทอง'+(ChestConfig.coinReward===1?'หนึ่ง':ChestConfig.coinReward)+'เหรียญ':
   earned?'เจ้าตอบปริศนาถูกทั้ง '+CHEST_SIZE+' ข้อ นี่คือรางวัลของเจ้า':
   'พยายามใหม่ เจ้าต้องตอบปริศนาถูกทั้ง '+CHEST_SIZE+' ข้อ เพื่อรับรางวัลเหรียญทอง',[],fairy);
 dialog.innerHTML=GoldCoinArt;
 dialog.querySelector('svg').classList.add('rewardCoin');
 if(!earned)dialog.querySelector('svg').classList.add('missedCoin');
 const fairy=chestFairy(dialog,'gift');
 const title=document.createElement('h2');
 title.id='coinTitle';
 title.textContent=message;
 dialog.append(title);
 block(dialog,'coinTotal',(earned?'+'+ChestConfig.coinReward+' เหรียญ • ':'')+'สะสม '+state.coins+' เหรียญ');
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
