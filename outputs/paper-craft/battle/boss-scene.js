// The encounter is triggered by player input only, never by walk() or save restoration.
const BossScene=(()=>{
 const preview=FreeSail.active&&new URLSearchParams(location.search).get('boss')==='1';
 let seen=false;
 function enterIsland(i){
  seen=state.dragonHP===0;
  const armed=i===skullIndex(state);
  kid.classList.toggle('armed',armed);
  if(armed){
   const view=$('battle');
   if(!view.querySelector('.battleBeast svg')){
    view.querySelector('.battleBeast').innerHTML=BattleDragon;
   }
  }
 }
 function firstMove(){
  if(land?.i!==skullIndex(state)||seen)return false;
  seen=true;
  pausePlay();hush();
  $('stride').removeAttribute('transform');
  $('battle').showModal();
  FireFight.start();
  return true
 }
 return {preview,enterIsland,firstMove,get waiting(){return !seen}}
})();
