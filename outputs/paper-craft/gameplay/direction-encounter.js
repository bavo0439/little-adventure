// Only guardians using relative directions allow a second attempt.
function directionEncounter(island,monster,disembark){
 if(!island.directionAttempt){
   const [,,q,...a]=VoyageClues.riddle(state)
   island.directionAttempt={q,a,k:0,commaPause:VoyageConfig.phraseMs,choiceOrder:shuffle(a),retry:false}
   save()
 }
 const attempt=island.directionAttempt
 function ask(){
   quiz(attempt,attempt.retry?'ลองอีกครั้ง • เหลือ 1 ครั้ง':'',answer)
   if(attempt.retry){
     const help=button(gate,'คำใบ้ (Hint)',()=>{
       const portrait=gate.querySelector('.portrait')
       portrait.style.backgroundImage='none'
       portrait.innerHTML=PrizeCompass.hint(state.skyClues[state.n],VoyageClues.directionIndex(state))
       portrait.setAttribute('aria-label','เข็มทิศแสดงคำใบ้ปริศนา')
       help.disabled=true
     })
     gate.querySelector('.answers').before(help)
   }
   guardian(monster,true)
 }
 function answer(ok){
   if(island.directionAttempt!==attempt)return
   if(!ok){
     island.mistakes=(island.mistakes||0)+1
     if(!attempt.retry){
       attempt.retry=true
       save()
       if(typeof GameSound!=='undefined'&&GameSound.queueMs)attempt.delayReadMs=GameSound.queueMs('afterWrongMs')
       return ask()
     }
   }
   delete island.directionAttempt
   if(!ok){
     state.life--
     $('lives').children[state.life].classList.add('lost')
     if(!state.life){save();hint();showLoss();return}
   }
   island.directionPassed=true
   if(ok&&!attempt.retry)CurrencyManager.add('compass',VoyageConfig.firstTryCompasses,state)
   save();hint()
   if(ok&&!attempt.retry)return showCompassGift(disembark)
   disembark()
   if(ok)speak('เก่งมาก กัปตันน้อย')
   else{
     const feedback='เสียหัวใจ 1 ดวง คำตอบคือ '+attempt.a[0]
     hint(feedback);speak(feedback)
   }
 }
 ask()
}

function showCompassGift(disembark){
 const dialog=$('coinGift')
 dialog.innerHTML=PrizeCompass.reward
 const title=document.createElement('h2')
 title.id='coinTitle'
 title.textContent='เก่งมาก! ได้รับเข็มทิศ '+VoyageConfig.firstTryCompasses+' ชิ้น'
 dialog.append(title)
 block(dialog,'coinTotal','สะสมแล้ว '+state.compasses+' ชิ้น')
 button(dialog,'เก็บไว้',()=>dialog.close())
 let cancelCoin=()=>{},cancelSpeak=()=>{}
 dialog.onclose=()=>{cancelCoin();cancelSpeak();hush();disembark()}
 dialog.showModal()
 const line='เจ้าตอบถูกตั้งแต่ครั้งแรก รับเข็มทิศไป'+(VoyageConfig.firstTryCompasses===1?'หนึ่ง':VoyageConfig.firstTryCompasses)+'ชิ้น'
 const speakGift=()=>{if(dialog.open)speak(line)}
 const playCoin=()=>{
   if(!dialog.open)return
   GameSound.coin()
   const coinDelay=typeof GameSound!=='undefined'&&GameSound.queueMs?GameSound.queueMs('afterCoinMs'):0
   if(coinDelay>0&&typeof GameSound!=='undefined'&&GameSound.scheduleCue)cancelSpeak=GameSound.scheduleCue(coinDelay,speakGift)
   else speakGift()
 }
 const delay=typeof GameSound!=='undefined'&&GameSound.queueMs?GameSound.queueMs('afterCorrectMs'):0
 if(delay>0&&typeof GameSound!=='undefined'&&GameSound.scheduleCue)cancelCoin=GameSound.scheduleCue(delay,playCoin)
 else playCoin()
}
