const rewards=[
 [10,'🚩','ธงปะการัง','flagRed'],[25,'🎩','หมวกกัปตัน','captain'],
 [50,'🦜','นกแก้วคู่ใจ','parrot'],[100,'⛵','เรือทองคำ','goldShip'],
 [200,'🌅','ทะเลยามเย็น','sunset'],[300,'👑','กัปตันในตำนาน','legend']
];
function equip(){
 for(const [cost,,,id] of rewards)document.body.classList.toggle(id,state.stars>=cost&&state.crew.enabled[id]!==false);
}
function award(delayMs=0){
 ++state.stars;equip();
 const gift=rewards.find(r=>r[0]===state.stars);
 if(gift&&typeof GameSound!=='undefined'){
   if(delayMs>0&&GameSound.scheduleCue)GameSound.scheduleCue(delayMs,()=>GameSound.milestone?.());
   else GameSound.milestone?.()
 }
 return gift?'\nปลดล็อก '+gift[1]+' '+gift[2]:''
}
