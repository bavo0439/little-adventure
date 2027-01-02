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
 if(state.dragonHP!==0||land?.i!==skullIndex(state)||!nodes[land.i].contains(slot))return;
 const island=state.islands[land.i];
 island.bonuses??=rollSkullBonuses();
 if(island.bonuses.some(item=>item.opened||item.maze))return;
 const reward=island.bonuses[index];
 if(!reward)return;
 reward.maze={};
 pausePlay();
 TreasureArt.setMap(slot,true);
 playSkullMaze(reward)
}

function playSkullMaze(reward){
 const voyage=state,progress=reward.maze;
 const dialog=document.createElement('dialog'),scene=document.createElement('iframe');
 dialog.style.cssText='padding:0;border:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#10223a';
 scene.style.cssText='display:block;width:100%;height:100%;border:0';
 scene.title='เขาวงกตสมบัติมังกร';
 dialog.oncancel=e=>e.preventDefault();
 const current=()=>state===voyage&&reward.maze===progress&&!reward.opened;
 // The voyage owns the prize. The maze can only report progress or its outcome.
 scene.skullMaze={
  name:reward.name,
  progress,
  checkpoint(snapshot){
   if(!current())return;
   Object.assign(progress,snapshot);
   save()
  },
  finish(won){
   if(!current())return;
   delete reward.maze;
   reward.opened=true;
   reward.missed=won!==true;
   if(!reward.missed){
    CurrencyManager.add('food',reward.food);
    CurrencyManager.add('coin',reward.coin)
   }
   save();
   scene.mazeSound=null;
   dialog.close();
   dialog.remove();
   showSkullVictory(reward);
   if(!reward.missed){
    const delay=typeof GameSound!=='undefined'&&GameSound.queueMs?GameSound.queueMs('afterMazeChestMs'):0;
    if(delay>0&&GameSound.scheduleCue)GameSound.scheduleCue(delay,()=>GameSound.result('victory'));
    else GameSound.result('victory')
   }
  }
 };
 if(typeof GameSound!=='undefined')scene.mazeSound=GameSound;
 scene.src=(typeof PirateShopEngine==='undefined'?url=>url:PirateShopEngine.sceneUrl)('minigames/dragon-maze.html');
 dialog.append(scene);
 document.body.append(dialog);
 dialog.showModal()
}

function showSkullVictory(reward){
 CurrencyManager.refreshHUD();
 const end=$('end'),title=document.createElement('strong');
 title.textContent='🏆 Victory!';
 const items=[];
 if(!reward.missed&&reward.food)items.push('อาหาร +'+reward.food);
 if(!reward.missed&&reward.coin)items.push('เหรียญทอง +'+reward.coin);
 end.querySelector('div').replaceChildren(title,document.createElement('br'),
  'ยินดีด้วย กัปตันน้อย!',document.createElement('br'),
  reward.missed?'ปราบมังกรสำเร็จแล้ว':reward.name,document.createElement('br'),
  reward.missed?'ออกจากเขาวงกตโดยไม่ได้รับรางวัล':items.join(' • '));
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
   const reading=chestReading(o,id,done=>speakLines(lines,ChestConfig.speechMs,fairy,done,0,0,null,'question'));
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
   present(question,'หีบสมบัติ • ข้อ '+(index+1)+' / '+CHEST_SIZE,(ok,answer,answerOK,markOK,wrongIndex=null)=>{
     if(o.count!==index)return;
     const result=IslandFlow.submit(state,i,answerOK,markOK);
     if(!result)return;
     record(question,answerOK);
     if(result.healed)$('lives').children[state.life-1].classList.remove('lost');
     else if(result.damage)$('lives').children[state.life].classList.add('lost');
     const chestDelay=typeof GameSound!=='undefined'&&GameSound.queueMs?GameSound.queueMs('afterChestAnswerMs'):0;
     const correctDelay=typeof GameSound!=='undefined'&&GameSound.queueMs?GameSound.queueMs('afterCorrectMs'):0;
     const bonus=result.correct?award(result.opened?chestDelay+700:correctDelay):'';
     save();hint();
     const feedback=result.correct?'ถูกทั้งคำตอบและเครื่องหมาย ⭐':
       (!markOK?'เลือกเครื่องหมายผิด':hasImageChoices(question)?'คำตอบคือภาพนี้':'คำตอบคือ '+answer)+
       (result.damage?'\nเสียหัวใจ 1 ดวง เหลือ '+(state.life-Number(result.healed))+' ดวง':'\nเหลือหัวใจ 0 ดวง');
     const reason=markOK&&!answerOK&&question.id?'\n'+(question.why||advice[question.skill]):'';
     const manualGift=result.opened&&result.correct;
     const gift=()=>showCoinGift(result.sword,result.coins,o.correctCount);
     const action=result.lost?['ตกลง',()=>chestLoss(onDone)]:
       manualGift?['🎁 รับรางวัล',()=>{onDone?.();gift()}]:
       result.opened?['กลับเกาะ']:['ข้อต่อไป',ask];
     const gold=result.opened&&!onDone?'\nไปที่ท่าเรือเพื่อพบผู้เฝ้าเกาะ':'';
     const recovery=result.healed?'\nเปิดหีบได้หัวใจคืน 1 ดวง ตอนนี้มี '+state.life+' ดวง':'';
     const actions=onDone&&result.opened&&!manualGift?[]:[action];
     feedbackCard(feedback+reason+bonus+recovery+gold,actions,question,answerOK,result.correct,markOK,{heartLost:result.damage,wrongIndex:!answerOK&&markOK&&Number.isInteger(wrongIndex)&&wrongIndex>=0?wrongIndex:null});
     if(onDone)menuBack(onDone);
     if(result.opened){
       TreasureArt.setMap(nodes[i].querySelector('.chest'),true);
       if(result.coinEarned)TreasureArt.celebrate(gate);
       gate.scrollTop=0;
       if(chestDelay>0&&typeof GameSound!=='undefined'&&GameSound.scheduleCue){
         GameSound.scheduleCue(chestDelay,()=>{if(gate.open)ChestSound.play(result.coinEarned)});
       }else ChestSound.play(result.coinEarned);
       if(manualGift)return;
       const next=gate.querySelector('button.feedbackAction');
       if(next){
         if(typeof RevealPlayer!=='undefined')RevealPlayer.setLock(next,'gift',true);
         else next.disabled=true;
         setTimeout(()=>{
           if(typeof RevealPlayer!=='undefined')RevealPlayer.setLock(next,'gift',false);
           else next.disabled=false;
           gift()
         },ChestConfig.giftDelayMs)
       }else{
         setTimeout(gift,ChestConfig.giftDelayMs)
       }
     }
   },symbol,null,o,onDone)
 }
 narrate('symbol',['เครื่องหมายวิเศษของเจ้าคือ'+markName(symbol)],ask)
}
