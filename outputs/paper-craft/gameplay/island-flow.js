// Small-island progression. state.n counts departures, not opened chests.
const IslandFlow = (() => {
 const finalMessage=VoyageClues.finalMessage;
 function init(s){
  s.coins??=0;
  s.compasses??=0;
  s.order.forEach((i,n)=>{
   const island=s.islands[i];
   // Existing completed chests stay completed, without retroactive gold.
   if(n<s.n){island.open=true;island.departed=true}
  });
  if(s.ashore!=null&&s.islands[s.ashore].departed)s.ashore=null;
  VoyageClues.init(s)
 }
 function submit(s,i,answerOK,markOK){
  const o=s.islands[i];
  if((!s.life&&!o.finishChest)||o.open||o.count>=CHEST_SIZE||i!==s.order[s.n])return;
  const correct=answerOK&&markOK;
  // Older saves have a count but no per-answer history. Credit prior steps.
  o.correctCount??=o.count;
  if(correct)o.correctCount++;
  o.count++;
  const damage=!correct&&s.life>0;
  if(damage)s.life--;
  if(!s.life)o.finishChest=true;
  const level=levels[s.difficulty];
  let healed=false,coins=0;
  if(o.count===CHEST_SIZE&&s.life>0){
   o.open=true;
   if(typeof RoyalNavy!=='undefined')RoyalNavy.resetRound(s);
   coins=ChestConfig.coinsByScore[o.correctCount]??0;
   o.coinEarned=coins>0;
   if(o.coinEarned)CurrencyManager.add('coin',coins,s);
   if(level.heal&&s.life<level.max){s.life++;healed=true}
  }
  return {correct,damage,healed,coins,coinEarned:o.coinEarned===true,sword:o.open===true&&s.n===s.order.length-1,opened:o.open===true,lost:s.life===0&&o.count===CHEST_SIZE}
 }
 function depart(s,i){
  const o=s.islands[i];
  if(!s.life||!o.open||o.departed||s.order[s.n]!==i)return false;
  o.departed=true;
  s.n++;
  VoyageClues.issue(s);
  s.ready=true;
  return true
 }
 return {init,submit,depart,finalMessage};
})();

function board(){
 const i=land.i;
 if(!FreeSail.active&&i<skullIndex(state)&&!IslandFlow.depart(state,i)){
   hint('เปิดหีบให้สำเร็จก่อนออกเรือนะ');
   const {foot}=Archipelago.pier(land);
   walk(foot.x,foot.y);return
 }
 state.ashore=null;land=null;kid.remove();ship.style.pointerEvents='none';$('fog').style.display='';camera();save();hint();
 if(!FreeSail.active&&i<skullIndex(state))showClue()
}

function showLoss(){
 GameSound.result('defeat');
 $('end').showModal()
}
