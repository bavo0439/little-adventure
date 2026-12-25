// Switch between 'png' and 'svg' for all small-island portraits.
const guardianStyle='png';
function paintGuardian(element,id,halt=false){
 if(guardianStyle==='svg'){
  element.innerHTML=GuardianArt(id,halt);
  return
 }
 element.style.backgroundImage=halt?'url("art/guardians-stop.png")':'url("art/guardians.png")';
 element.style.backgroundSize='200% 200%';
 element.style.backgroundRepeat='no-repeat';
 element.style.backgroundPosition=(id%2*100)+'% '+(id>1?100:0)+'%';
}
