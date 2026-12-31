function playUiTap(){
 if(typeof Advanced!=='undefined'&&Advanced.active)return;
 if(typeof GameSound!=='undefined')GameSound.uiTap?.()
}
function button(parent,label,act,cls=''){
 const b=document.createElement('button');labelAction(b,label);b.className=cls;b.onclick=act;parent.append(b);return b
}
function menuBack(previous=()=>gate.close(),parent=gate){
 const back=button(parent,'Back',()=>{
   clearTimeout(memoryTimer);
   hush();
   playUiTap();
   previous()
 },'menuBack');
 parent.prepend(back);
 return back
}
function block(parent,cls,txt){
 const el=document.createElement('div');el.className=cls;el.textContent=txt;parent.append(el);return el
}
const chestMarks={'◯':'วงกลม','✕':'กากบาท','/':'ขีดเฉียง'};
function markName(m){return chestMarks[m]}
function box(msg,actions){
 clearTimeout(memoryTimer);gate.classList.remove('clueScreen','guard','challenge','lesson','book','departure','testGallery');gate.scrollTop=0;
 hush();gate.replaceChildren();let title=document.createElement('p');title.textContent=msg;gate.append(title);
 actions.forEach(([label,fn])=>{
 button(gate,label,()=>{hush();playUiTap();gate.close();fn?.()})
 });if(!gate.open)gate.showModal()
}
function showLowFoodWarning(){
 box('กัปตันครับ อาหารใกล้หมดแล้ว เราไปซื้อขนมปังที่ตลาดกัน',[
   ['ยกเลิก'],['ไปร้านขนมปัง',CurrencyTrading.openFoodFromMap]
 ]);
 const shop=gate.lastElementChild;
 shop.classList.add('foodShopAction');
 shop.insertAdjacentHTML('afterbegin',CurrencyIcons.breadIconSvg());
 shop.firstElementChild.setAttribute('aria-hidden','true')
}
gate.oncancel=e=>e.preventDefault();
