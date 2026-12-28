// Local sandbox. No progression locks or shared rewards with the standard voyage.
const FreeSail=(()=>{
 const active=typeof location!=='undefined'&&new URLSearchParams(location.search).get('demo')==='1';
 function hintText(){
  $('fog').style.display='none';
  $('spyglass').hidden=true;
  $('advancedMenu').hidden=true;
  labelAction(cards,'🏝️ เลือกเกาะ');
  if(!hasDragonSword(state)&&!land)return 'DEMO • เลือกเกาะเล็กแล้วเปิดหีบใบแรกเพื่อรับดาบ';
  if(!land)return 'DEMO • แตะท่าเรือ หรือกดเลือกเกาะเพื่อไปทันที';
  if(land.i===skullIndex(state))return 'DEMO • สำรวจเกาะมังกร แตะท่าเรือเพื่อกลับเรือ';
  return state.islands[land.i].open?'DEMO • เปิดหีบแล้ว แตะท่าเรือเพื่อกลับเรือ':'DEMO • แตะหีบเพื่อเปิด หรือแตะท่าเรือเพื่อกลับเรือ'
 }
 function travel(i){
  pausePlay();
  if(land)board();
  Object.assign(state,Coast.dock(state.islands[i]));
  position();
  enter(i)
 }
 function destinations(){
  pausePlay();
  const choices=islandNames.map((name,i)=>['🏝️ เกาะ'+name,()=>travel(i)]);
  choices.push(['🏝️ เกาะมังกร',()=>travel(skullIndex(state))]);
  if(land)choices.push(['กลับเรือ',board]);
  choices.push(['Back']);
  box(hasDragonSword(state)?'DEMO • มีดาบปราบมังกรแล้ว':'DEMO • เลือกเกาะเพื่อไปทันที',choices)
 }
 function chest(i){
  const o=state.islands[i];
  if(o.open)return hint('เปิดหีบนี้แล้ว');
  const first=!hasDragonSword(state);
  o.open=true;
  CurrencyManager.add('coin',ChestConfig.coinReward,state);
  TreasureArt.setMap(nodes[i].querySelector('.chest'),true);
  save();hint();ChestSound.play();
  box('เปิดหีบสมบัติแล้ว',[]);
  TreasureArt.celebrate(gate);
  setTimeout(()=>{gate.close();showCoinGift(first)},ChestConfig.giftDelayMs)
 }
 return {active,hintText,destinations,chest}
})();
