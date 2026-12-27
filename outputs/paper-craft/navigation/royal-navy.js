// A patrol owns its coordinates and route. It never reveals fog or moves the camera.
const RoyalNavy=(()=>{
 const spawnDistance=1000,range=800,retreatDistance=300,clashDistance=75;
 let fleet=[],frame,last,nextRoute,offshore,lanes,player;
 const navigable=(x,y)=>safe(x,y)&&offshore.clear(x,y);
 const routes=createSeaRoutes(navigable);
 const distance2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
 function create(type,index){
   const ns='http://www.w3.org/2000/svg';
   const vessel=document.createElementNS(ns,'g');
   vessel.id='royalNavy'+(index||'');
   vessel.classList.add('royalNavy');
   vessel.dataset.type=type.id;
   vessel.setAttribute('pointer-events','none');
   vessel.setAttribute('aria-label','เรือราชนาวีขนาด'+(type===large_royal_navy?'ใหญ่':type===medium_royal_navy?'กลาง':'เล็ก'));
   vessel.append(ship.querySelector('ellipse').cloneNode());
   const direction=document.createElementNS(ns,'g');
   direction.classList.add('navyDirection');
   const foam=$('foam').cloneNode(true);
   foam.removeAttribute('id');
   foam.classList.add('navyFoam');
   direction.append(foam);
   const [art,w,h]=type===large_royal_navy?['flagship',336,264]:
     type===small_royal_navy?['cutter',224,208]:['brig',272,224];
   direction.insertAdjacentHTML('beforeend','<g class="bob"><image href="./art/royal-navy/'+art+'.svg" x="'+(-w/2)+'" y="'+(-h*254/280)+'" width="'+w+'" height="'+h+'"/></g>');
   for(const part of $('direction').querySelectorAll(':scope > use,:scope > .bowWash')){
     direction.append(part.cloneNode(true))
   }
   vessel.append(direction);
   ship.before(vessel);
   vessel.style.display="none";
   return {type,vessel,direction,route:[],retry:0,facing:1,painted:-Infinity}
 }
 function spawn(){
   const pool=lanes.filter(p=>distance2(p,state)>=spawnDistance**2);
   if(pool.length)return {...pool[Math.floor(Math.random()*pool.length)]}
 }
 // Choose a clear heading even in small pockets cut off by overlapping shores.
 function patrol(pos){
   const angle=Math.random()*2*Math.PI;
   let best,span=0;
   for(let i=0;i<16;i++){
     const heading=angle+i*Math.PI/8;
     const dx=Math.cos(heading),dy=Math.sin(heading);
     let p=pos;
     for(let d=20;d<=600;d+=20){
       const q={x:pos.x+dx*d,y:pos.y+dy*d};
       if(!routes.visible(p,q))break;
       p=q;
       if(d>span){span=d;best=q}
     }
     if(span>=300)break
   }
   return best?[best]:[]
 }

 // Cancel stale pursuits immediately, but budget one new route per frame.
 function plan(now){
   if(!player||player.x!==state.x||player.y!==state.y){
     player={x:state.x,y:state.y,sheltered:offshore.sheltered(state.x,state.y,shallowWaterDistance)}
   }
   for(const boat of fleet){

     if(!boat.pos)continue;
     const chase=!player.sheltered&&distance2(boat.pos,state)<=range**2;
     if(chase!==boat.chase){
       boat.chase=chase;
       boat.route=[];
       boat.target=null;
       boat.retry=0;
       boat.vessel.classList.toggle('moving',false)
     }
   }
   for(let i=0;i<fleet.length;i++){
     const boat=fleet[nextRoute];
     nextRoute=(nextRoute+1)%fleet.length;
     const {pos,chase,target}=boat;
     if(!pos||now<boat.retry)continue;
     if(chase){
       if(target&&distance2(target,state)<1)continue;
       let goal=player;
       if(!navigable(goal.x,goal.y)){
         // The player can be just outside shelter but inside our safety margin.
         goal=lanes.reduce((best,p)=>distance2(p,player)<distance2(best,player)?p:best);
       }
       const route=routes.find(pos,goal);
       boat.target=route?player:null;
       if(route)boat.route=route;
       else if(!boat.route.length)boat.route=patrol(pos);
       boat.retry=now+(route?100:500)
     }else{
       if(boat.route.length)continue;
       boat.route=patrol(pos);
       boat.retry=boat.route.length?0:now+500
     }
     boat.vessel.classList.toggle('moving',!!boat.route.length);
     break
   }
 }
 function update(boat,now,elapsed){
   const {pos,route,type,vessel,direction}=boat;
   if(!pos)return;
   if(route.length){
     const dx=route[0].x-pos.x;
     if(Math.abs(dx)>1)boat.facing=Math.sign(dx);
     advanceShip(pos,route,type.speed,elapsed,null);
     if(!route.length)vessel.classList.toggle('moving',false)
   }
   // Include the hull and wake so they don't disappear at the viewport edge.
   if(cam&&(Math.abs(pos.x-cam.cx)>cam.width/2+120||Math.abs(pos.y-cam.cy)>cam.height/2+120)){
     if(!vessel.style.display)vessel.style.display='none';
     return
   }
   const far=(pos.x-state.x)**2+(pos.y-state.y)**2>450**2;
   if(!vessel.style.display&&far&&now-boat.painted<1000/30-.1)return;
   if(vessel.style.display)vessel.style.display='';
   if(boat.shownFacing!==boat.facing){
     direction.setAttribute('transform','scale('+boat.facing+' 1)');
     boat.shownFacing=boat.facing
   }
   at(vessel,pos.x,pos.y,.46);
   boat.painted=now
 }
 const specs=()=>[small_royal_navy,medium_royal_navy,large_royal_navy];
 function schedule(){
   if(state.navy?.leg!==0&&(state.n<1||!state.islands[state.order[0]].open))return;
   // Legacy no-ship rolls had done:true but no ship index.
   if(state.navy?.index==null){
     const roll=Math.random();
     const remaining=state.order.length-state.n+1;
     state.navy={index:roll<.5?0:roll<.8?1:2,leg:state.n+Math.floor(Math.random()*remaining)};
     save()
   }
   const encounter=state.navy;
   if(encounter.done){cancelAnimationFrame(frame);return}
   if(state.n<encounter.leg)return;
   const finalLeg=state.n===state.order.length;
   if(encounter.at==null){
     encounter.at=Date.now()+(finalLeg?0:1000+Math.floor(Math.random()*14000));
     save()
   }
   // Never let the delay carry past the final departure for Skull Island.
   if(finalLeg||Date.now()>=encounter.at)start([specs()[encounter.index]])
 }
 function retreat(boat,encounter){
   const heading=Math.atan2(boat.pos.y-state.y,boat.pos.x-state.x);
   let pos;
   for(let i=0;i<360;i++){
     const a=heading+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/180;
     const x=state.x+retreatDistance*Math.cos(a),y=state.y+retreatDistance*Math.sin(a);
     if(navigable(x,y)){pos={x,y};break}
   }
   pos??=lanes.reduce((a,b)=>Math.abs(distance2(a,state)-retreatDistance**2)<Math.abs(distance2(b,state)-retreatDistance**2)?a:b);
   encounter.retreat={x:state.x,y:state.y,pos:{...pos}};
   boat.pos={...pos};
   boat.route=[];boat.target=null;boat.retry=0;boat.rx=boat.ry=null;
   boat.vessel.classList.toggle('moving',false);
   last=performance.now();
   update(boat,last,0);
   frame=requestAnimationFrame(tick)
 }
 // The modal covers the map. Stop its CSS, SVG and fish painting until it closes.
 function suspendMap(){
   const viewport=document.querySelector('.seaViewport')
   if(!viewport)return
   const map=viewport.querySelector('svg')
   const resume=map?.pauseAnimations&&!map.animationsPaused()
   if(resume)map.pauseAnimations()
   const display=viewport.style.display
   viewport.style.display='none'
   if(typeof JumpingFish!=='undefined')JumpingFish.suspend(true)
   return ()=>{
     viewport.style.display=display
     if(resume)map.unpauseAnimations()
     if(typeof JumpingFish!=='undefined')JumpingFish.suspend(false)
   }
 }
 function clash(boat){
   const encounter=state.navy;
   cancelAnimationFrame(frame);
   pausePlay();
   const dialog=document.createElement('dialog'),scene=document.createElement('iframe');
   dialog.style.cssText='padding:0;border:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#102338';
   scene.style.cssText='display:block;width:100%;height:100%;border:0';
   scene.title='Royal Navy Clash';
   scene.src='naval/index.html?voyage=1&ship='+['small','medium','large'][encounter.index];
   if(Advanced.active)scene.src+='&advanced=1';
   scene.remainingHp=encounter.remainingHp;
   // Local file pages can have opaque origins, hiding frameElement from the fight.
   if(encounter.remainingHp)scene.src+='#hp='+encodeURIComponent(JSON.stringify(encounter.remainingHp));
   scene.settle=(outcome,remainingHp)=>{
     if(encounter.done||encounter.retreat||state.navy!==encounter)return;
     if(outcome==='flee'){
       encounter.remainingHp=remainingHp;
       retreat(boat,encounter);
       CannonStatus.refresh();
       save();
       return 'หนีสำเร็จ'
     }
     delete encounter.remainingHp;
     encounter.done=true;
     const won=outcome===true;
     const amount=won?(encounter.index+1)*5:Math.min(5,CurrencyManager.get('coin'));
     if(won)CurrencyManager.add('food',amount);
     else state.coins=CurrencyManager.get('coin')-amount;
     CurrencyManager.refreshHUD();
     CannonStatus.refresh();
     save();
     boat.vessel.remove();
     fleet=[];
     return won?'อาหาร +'+amount:'ทอง −'+amount
   };
   function receiveRetreat(event){
     const localFile=location.protocol==='file:'&&event.origin==='null';
     if(event.source!==scene.contentWindow||(!localFile&&event.origin!==location.origin)||event.data?.type!=='naval-retreat')return;
     const {navy,cannons}=event.data;
     if(!Number.isInteger(navy)||navy<1||navy>specs()[encounter.index].hp||
        !Array.isArray(cannons)||cannons.length!==3||
        !cannons.every((hp,i)=>Number.isInteger(hp)&&hp>=0&&hp<=navalCannons[i].hp))return;
     if(scene.settle('flee',{navy,cannons}))scene.leave()
   }
   window.addEventListener('message',receiveRetreat);
   let restoreMap
   scene.leave=()=>{
     window.removeEventListener('message',receiveRetreat);
     dialog.close();dialog.remove();restoreMap?.();restoreMap=null;hint()
   };
   dialog.oncancel=e=>e.preventDefault();
   dialog.append(scene);
   document.body.append(dialog);
   dialog.showModal()
   restoreMap=suspendMap()
 }
 function tick(now){
   frame=requestAnimationFrame(tick);
   const elapsed=Math.max(0,now-last);last=now;
   if(land||document.hidden){
     for(const {vessel} of fleet)if(!vessel.style.display)vessel.style.display='none';
     return
   }
   if(!fleet.length){schedule();return}
   const wait=state.navy?.retreat;
   if(wait){
     const boat=fleet[0];
     boat.pos??={...wait.pos};
     if(state.x===wait.x&&state.y===wait.y){update(boat,now,0);return}
     delete state.navy.retreat;
     save()
   }
   if(!fleet[0].pos){
     // If no distant water is available, retry only after the player moves.
     if(player?.x===state.x&&player.y===state.y)return;
     player={x:state.x,y:state.y,sheltered:offshore.sheltered(state.x,state.y,shallowWaterDistance)};
     for(const boat of fleet){
       boat.pos=spawn();
       update(boat,now,0)
     }
     return
   }
   if(!state.startedSailing&&!state.n&&!state.ready){
     for(const boat of fleet)update(boat,now,0);
     return
   }
   plan(now);
   for(const boat of fleet){
     update(boat,now,elapsed);
     if(boat.chase&&state.navy&&!state.navy.done&&!document.querySelector('dialog[open]')){
       // Sweep relative movement so a slow frame cannot skip contact.
       const x=boat.pos.x-state.x,y=boat.pos.y-state.y;
       const dx=(boat.rx??x)-x,dy=(boat.ry??y)-y;
       const t=Math.max(0,Math.min(1,-(x*dx+y*dy)/(dx*dx+dy*dy||1)));
       boat.rx=x;boat.ry=y;
       if((x+t*dx)**2+(y+t*dy)**2<=clashDistance**2){clash(boat);return}
     }else boat.rx=boat.ry=null
   }
 }
 function start(types=[]){
   cancelAnimationFrame(frame);
   for(const boat of fleet)boat.vessel.remove();
   fleet=types.map(create);
   if(!fleet.length){last=performance.now();frame=requestAnimationFrame(tick);return}
   offshore=Coast.offshore(state.islands,shallowWaterDistance,H);
   player=null;
   routes.prepare();
   lanes=[];
   for(let y=100;y<=H-40;y+=20)for(let x=60;x<=W-60;x+=20){
     if(navigable(x,y))lanes.push({x,y})
   }
   if(!lanes.length)return;
   nextRoute=0;
   last=performance.now();
   frame=requestAnimationFrame(tick)
 }
 return {start}
})();
