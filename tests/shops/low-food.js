window.addEventListener('load',()=>{
 const result=document.createElement('div');
 result.id='testResult';
 const expect=(ok,msg)=>{if(!ok)throw Error(msg)};
 try{
   state={x:0,y:0,crew:{food:5.1},startedSailing:true};
   land=null;
   path=p=>[p];
   position=()=>{};
   save=()=>{};
   speak=()=>{};
   gate.close();
   let next,arrived=false;
   window.requestAnimationFrame=fn=>{next=fn;return 1};
   function move(){
     state.crew.travelRemainder=299;
     sail({x:state.x+10,y:0},()=>{arrived=true});
     const tick=next;
     next=null;
     tick(performance.now()+100);
   }
   move();
   expect(state.crew.food===5&&!gate.open&&arrived,'5.0 should allow arrival');
   arrived=false;
   move();
   expect(state.crew.food===4.9&&gate.open&&!arrived&&!next,'4.9 should interrupt arrival');
   expect(!ship.classList.contains('moving')&&$('target').getAttribute('visibility')==='hidden','ship stopped');
   const shop=gate.querySelector('.foodShopAction');
   expect(shop.querySelector('svg').getBoundingClientRect().width>0&&gate.scrollWidth<=gate.clientWidth,'bread icon and layout');
   gate.querySelector('button').click();
   expect(!gate.open&&!next,'cancel stays stopped');
   move();
   expect(!gate.open&&arrived,'no repeated warning');
   state.crew.food=5;
   move();
   gate.querySelector('.foodShopAction').click();
   expect(!gate.open&&document.querySelector('dialog.fishShopGate[open][data-shop-id="food"]'),'food shop entrance');
   result.textContent='PASS: threshold, stop, cancel, rearm and bread shop';
 }catch(e){result.textContent='FAIL: '+e.message}
 document.body.append(result);
});
