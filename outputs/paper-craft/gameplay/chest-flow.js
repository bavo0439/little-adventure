function rollSkullBonuses(){
 const {small,food,mediumCoin,largeCoin}=ChestConfig.bonus;
 const amount=({min,max})=>min+GameRandom.integer(max-min+1);
 return GameRandom.shuffle([
  {name:'Small Bonus',food:amount(small),coin:amount(small)},
  {name:'Medium Bonus',food:amount(food),coin:amount(mediumCoin)},
  {name:'Large Bonus',food:amount(food),coin:amount(largeCoin)}
 ])
}

function openSkullBonus(index,slot){
 if(land?.i!==skullIndex(state)||!nodes[land.i].contains(slot))return;
 const island=state.islands[land.i];
 island.bonuses??=rollSkullBonuses();
 if(island.bonuses.some(item=>item.opened))return;
 const reward=island.bonuses[index];
 reward.opened=true;
 if(reward.food)CurrencyManager.add('food',reward.food);
 if(reward.coin)CurrencyManager.add('coin',reward.coin);
 pausePlay();
 TreasureArt.setMap(slot,true);
 showSkullVictory(reward);
 GameSound.result('victory')
}

function showSkullVictory(reward){
 CurrencyManager.refreshHUD();
 const end=$('end'),title=document.createElement('strong');
 title.textContent='🏆 Victory!';
 const items=[];
 if(reward.food)items.push('อาหาร +'+reward.food);
 if(reward.coin)items.push('เหรียญทอง +'+reward.coin);
 end.querySelector('div').replaceChildren(title,document.createElement('br'),
  'ยินดีด้วย กัปตันน้อย!',document.createElement('br'),
  reward.name,document.createElement('br'),items.join(' • '));
 end.showModal()
}

function chestLoss(onDone){
 const message='เสียใจด้วยกัปตัน, เธอตอบปริศนาไม่ผ่าน, พยายามใหม่นะ';
 if(onDone){
   box(message,[['เริ่มเกมใหม่',onDone]]);
   menuBack(onDone)
 }else{
   const end=$('end');
   end.querySelector('div').textContent=message;
   showLoss()
 }
 speak(message,[],null,null,ChestConfig.speechMs)
}
function chestRun(onDone=null){
 if(FreeSail.active)return FreeSail.chest(land.i);
 const i=land.i,o=state.islands[i];
 if((!state.life&&!o.finishChest)||i!==state.order[state.n])return;
 if(o.open&&hasDragonSword(state))return box('ได้รับดาบปราบมังกรแล้ว ไปที่ท่าเรือเพื่อออกเดินทางกันเถอะ',[['ตกลง']]);
 if(o.open)return box('เปิดหีบแล้ว ไปที่ท่าเรือเพื่อรับคำใบ้จากผู้เฝ้าเกาะนะ',[['ตกลง']]);
 if(!o.questions?.length){
   const questions=QuestionEngine.generateChest(i);
   if(!questions.length){
     box('กรุณาเปิดระดับโจทย์อย่างน้อยหนึ่งหมวดใน Advanced ก่อนเปิดหีบ',onDone?[]:[['กลับเกาะ']]);
     if(onDone)menuBack(onDone);
     return
   }
   o.questions=questions
 }
 o.count??=0;
 state.symbols??=[];
 const symbol=state.symbols[state.n]??=pick(Object.keys(chestMarks));
 save();
 function narrate(id,lines,next){
   box('',[]);
   const fairy=chestFairy(gate);
   const reading=chestReading(o,id,done=>speakLines(lines,ChestConfig.speechMs,fairy,done));
   const open=button(gate,'เปิดหีบ',next);
   if(onDone)menuBack(onDone);
   reading(busy=>open.disabled=busy)
 }
 function ask(){
   const q=o.questions[o.count];
   if(!q.listening||!q.story||q.part!==1||o.introDone===o.count)return answerQuestion();
   narrate('intro'+o.count,['จงฟังที่ข้าเล่าให้ดี เพื่อตอบคำถามปริศนา '+q.parts+' ข้อ ต่อจากนี้',q.story],()=>{
     o.introDone=o.count;
     save();answerQuestion()
   })
 }
 function answerQuestion(){
   const question=o.questions[o.count];
   const index=o.count;
   present(question,'หีบสมบัติ • ข้อ '+(index+1)+' / '+CHEST_SIZE,(ok,answer,answerOK,markOK)=>{
     if(o.count!==index)return;
     const result=IslandFlow.submit(state,i,answerOK,markOK);
     if(!result)return;
     record(question,answerOK);
     if(result.healed)$('lives').children[state.life-1].classList.remove('lost');
     else if(result.damage)$('lives').children[state.life].classList.add('lost');
     const bonus=result.correct?award():'';
     save();hint();
     const feedback=result.correct?'ถูกทั้งคำตอบและเครื่องหมาย ⭐':
       (!markOK?'เลือกเครื่องหมายผิด':hasImageChoices(question)?'คำตอบคือภาพนี้':'คำตอบคือ '+answer)+
       (result.damage?'\nเสียหัวใจ 1 ดวง เหลือ '+(state.life-Number(result.healed))+' ดวง':'\nเหลือหัวใจ 0 ดวง');
     const reason=markOK&&!answerOK&&question.id?'\n'+(question.why||advice[question.skill]):'';
     const action=result.lost?['ตกลง',()=>chestLoss(onDone)]:result.opened?['กลับเกาะ']:['ข้อต่อไป',ask];
     const gold=result.opened&&!onDone?'\nไปที่ท่าเรือเพื่อพบผู้เฝ้าเกาะ':'';
     const recovery=result.healed?'\nเปิดหีบได้หัวใจคืน 1 ดวง ตอนนี้มี '+state.life+' ดวง':'';
     feedbackCard(feedback+reason+bonus+recovery+gold,onDone&&result.opened?[]:[action],question,answerOK,result.correct,markOK);
     if(onDone)menuBack(onDone);
     if(result.opened){
       TreasureArt.setMap(nodes[i].querySelector('.chest'),true);
       if(result.coinEarned)TreasureArt.celebrate(gate);
       gate.scrollTop=0;ChestSound.play(result.coinEarned);
       const next=gate.querySelector('button');
       next.disabled=true;setTimeout(()=>{next.disabled=false;showCoinGift(result.sword,result.coins,o.correctCount)},ChestConfig.giftDelayMs)
     }
   },symbol,null,o,onDone)
 }
 narrate('symbol',['เครื่องหมายวิเศษของเจ้าคือ'+markName(symbol)],ask)
}
