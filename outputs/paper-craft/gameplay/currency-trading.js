const CurrencyTrading=(()=>{
 const shops=[
   ['Fish Shop','Fish','Coin'],
   ['Food Shop','Coin','Food'],
   ['Compass Shop','Compass','Cloth']
 ];
 function open(back){
   box('Shops',[]);
   gate.classList.add('book');
   const list=block(gate,'levelList','');
   for(const [name] of shops){
     button(list,name,()=>enter(name))
   }
   menuBack(back).focus()
 }
 function enter(name){
   const screen=document.createElement('dialog');
   screen.className='shopScreen';
   screen.setAttribute('aria-label',name);
   document.body.append(screen);
   screen.onclose=()=>screen.remove();
   menuBack(()=>screen.close(),screen);
   screen.showModal()
 }
 return {open}
})();
