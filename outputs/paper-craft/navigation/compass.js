let islandNames;
function setCompass(){
 const {north}=state.navigation;
 const dial=PirateNavigation.describe(state.navigation,islandNames);
 $('needle').setAttribute('transform','rotate('+dial.angle+')');
 const [dx,dy]=dial.northVector;
 $('northLabel').setAttribute('transform','translate('+(dx*51)+' '+(dy*51)+')');
 const label='N '+['↑','→','↓','←'][north];
 $('compass').setAttribute('aria-label',label);
 document.querySelector('.northKey svg').setAttribute('aria-label',label);
 $('courseClue').textContent=dial.clue
}
function readCourse(){
 speakLines(['กัปตันน้อย จงตามหาถังสมบัติ',$('courseClue').textContent,$('scopeGuide').textContent],400)
}
function briefing(){
 pausePlay();
 $('scopeGuide').textContent=state.barrelRevealed?'เจอถังแล้ว แตะถังเพื่อเก็บคำใบ้':'เมื่อเข้าใกล้ ให้กดกล้องส่องทางไกลเพื่อหาถัง';
 $('navyNow').checked=state.navy?.leg===0&&!state.navy.done;
 $('navyNow').closest('.navyChoice').style.display=state.navy?.done?'none':'';
 const merchant=$('merchantNow');
 merchant.checked=!!state.merchantNow;
 merchant.disabled=state.merchantRaidIsland==='start';
 merchant.closest('.navyChoice').style.display=merchant.disabled?'none':'';
 $('briefing').showModal();readCourse()
}
$('repeatCourse').onclick=readCourse;
$('setSail').onclick=()=>{
 const immediate=$('navyNow').checked;
 if(immediate&&!state.navy){
   state.navy={index:1,leg:0,at:0};
   save()
 }else if(!immediate&&state.navy?.leg===0&&!state.navy.done){
   delete state.navy;
   RoyalNavy.start();
   save()
 }
 const merchant=$('merchantNow');
 if(!merchant.disabled&&merchant.checked!==!!state.merchantNow){
   state.merchantNow=merchant.checked;
   MerchantShip.place();
   save()
 }
 $('briefing').close()
};
$('briefing').onclose=hush;
