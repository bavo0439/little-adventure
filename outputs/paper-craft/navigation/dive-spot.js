const DiveSpot=(()=>{
 const bubbles=$('diveBubbles'),button=$('diveBtn');
 const shortcut=$('sailToDive');
 shortcut.append(button.querySelector('svg').cloneNode(true));
 const spots=FishingConfig.spots;
 const {hintSize}=MerchantRaidConfig.MAP;
 const {markerSize,markerMinPx}=TreasureDiveConfig;
 button.style.width=button.style.height=hintSize+'px';
 let active=null;

 function place(s){
  // ไม่มีฟิลด์คือแผนที่ใหม่หรือเซฟเก่า ส่วน null คือดำน้ำจบแล้ว
  if(s.diveArea!==undefined||FreeSail.active||BossScene.preview||fishingDemo||Advanced.active)return;
  const fish=[s.fishingArea,s.secondFishingArea,s.thirdFishingArea,s.fourthFishingArea].filter(Boolean);
  const pool=[];
  for(let x=spots.marginX;x<=W-spots.marginX;x+=spots.gridStep){
   for(let y=spots.marginTop;y<=H-spots.marginBottom;y+=spots.gridStep){
    if(Math.hypot(x-s.bx,y-s.by)<spots.buoyClearance||Math.hypot(x-s.x,y-s.y)<spots.shipClearance)continue;
    if(fish.some(p=>Math.hypot(x-p.x,y-p.y)<spots.separation))continue;
    if(safe(x,y))pool.push({x,y});
   }
  }
  const candidates=GameRandom.shuffle(pool);
  const open=p=>[[-1,0],[1,0],[0,-1],[0,1]].every(([dx,dy])=>
   clearLine(p,{x:p.x+dx*markerSize/2,y:p.y+dy*markerSize/2}));
  const reachable=p=>SeaRoutes.find(s,p);
  s.diveArea=candidates.find(p=>open(p)&&reachable(p))||candidates.find(reachable);
 }

 function near(){
  const p=state.diveArea;
  return !!p&&!active&&!land&&state.ashore==null&&!FreeSail.active&&
   Math.hypot(state.x-p.x,state.y-p.y)<=spots.radius&&clearLine(state,p);
 }
 function moveTo(el,x,y){
  const transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-50%)`;
  if(el.style.transform!==transform)el.style.transform=transform;
 }
 function update(cx,cy,width,w,h){
  const p=state.diveArea;
  const hide=!p||!!land||state.ashore!=null||FreeSail.active||!!active;
  if(shortcut.hidden!==hide)shortcut.hidden=hide;
  if(hide){
   if(!bubbles.hidden)bubbles.hidden=true;
   if(!button.hidden)button.hidden=true;
   return;
  }
  const scale=w/width,x=w/2+(p.x-cx)*scale,waterY=h/2+(p.y-cy)*scale;
  const size=Math.max(markerMinPx,markerSize*scale);
  const enabled=near();
  if(shortcut.disabled===enabled)shortcut.disabled=!enabled;
  const outside=x<-size||x>w+size||waterY<-size||waterY>h+size;
  if(bubbles.hidden!==outside)bubbles.hidden=outside;
  if(bubbles.disabled===enabled)bubbles.disabled=!enabled;
  const hideButton=!enabled||x<0||x>w||waterY<0||waterY>h;
  if(button.hidden!==hideButton)button.hidden=hideButton;
  if(bubbles.hidden)return;
  if(bubbles.style.width!==size+'px')bubbles.style.width=bubbles.style.height=size+'px';
  // ฟองลอยเหนือจุดจริงเมื่อแถบคันเบ็ดบังจุดแตะ ไม่เปลี่ยนพิกัดหรือระยะเข้าเกม
  let y=waterY;
  if(!hideButton&&waterY>h-2*hintSize){
   const bar=$('seaTools').getBoundingClientRect();
   if(x+size/2>bar.left&&x-size/2<bar.right&&waterY+size/2>bar.top&&waterY-size/2<bar.bottom){
    y=bar.top-size/2;
   }
  }
  moveTo(bubbles,x,y);
  if(button.hidden)return;
  // เลือกด้านที่ไม่ทับเรือและเว้นพื้นที่แถบเครื่องมือริมจอ
  const radius=hintSize/2,offset=radius+size/2;
  const shipX=x+(state.x-p.x)*scale,shipY=waterY+(state.y-p.y)*scale;
  const sides=[[x+offset,y],[x-offset,y],[x,y+offset],[x,y-offset]];
  const fits=([a,b])=>a>=radius&&a<=w-radius&&b>=radius&&b<=h-radius&&
   Math.hypot(a-shipX,b-shipY)>=offset;
  const [left,top]=sides.find(side=>fits(side)&&side[1]>=hintSize&&side[1]<=h-2*hintSize)
   ||sides.find(fits)||sides[2];
  moveTo(button,Math.max(radius,Math.min(w-radius,left)),Math.max(radius,Math.min(h-radius,top)));
 }

 function flyRewards(cargo){
  const {rewardFlightMs:duration,rewardGapMs}=TreasureDiveConfig;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scale=cam?cam.w/cam.width:1;
  const x=cam?cam.w/2+(state.x-cam.cx)*scale:innerWidth/2;
  const y=cam?cam.h/2+(state.y-cam.cy)*scale:innerHeight/2;
  let index=0;
  for(const id of Object.keys(DiveInventory.labels)){
   const count=cargo[id];
   if(!count)continue;
   const coin=id==='coins',target=$(coin?'coinCount':'diveChest');
   const rect=target.getBoundingClientRect();
   const dx=rect.left+rect.width/2-x,dy=rect.top+rect.height/2-y;
   const item=document.createElement('span');
   item.className='diveReward';
   item.setAttribute('aria-hidden','true');
   item.style.left=x+'px';
   item.style.top=y+'px';
   item.innerHTML=DiveInventory.icon(id)+'<b>+'+count+'</b>';
   document.body.append(item);
   const pose=(a,b,k)=>`translate(-50%,-50%) translate(${a}px,${b}px) scale(${k})`;
   const frames=reduced?{opacity:[0,1,1,0],transform:[pose(dx,dy,1),pose(dx,dy,1)]}:[
    {transform:pose(0,0,.5),opacity:0},
    {transform:pose(0,-35,1.1),opacity:1,offset:.2},
    {transform:pose(dx*.48,dy*.6-42,.95),opacity:1,offset:.62},
    {transform:pose(dx,dy,.4),opacity:1}
   ];
   const flight=item.animate(frames,{duration:reduced?rewardGapMs:duration,delay:index++*rewardGapMs,fill:'both'});
   flight.oncancel=()=>item.remove();
   flight.onfinish=()=>{
    item.remove();
    if(coin)GameSound.coin();
    else GameSound.answer(true,true);
    if(!reduced)target.animate({scale:[1,1.2,1]},{duration:rewardGapMs});
   };
  }
 }
 function open(){
  if(!near()||document.querySelector('dialog[open]'))return;
  pausePlay();
  const game=state,point=game.diveArea;
  const dialog=document.createElement('dialog'),scene=document.createElement('iframe');
  dialog.id='mapDive';
  scene.title='ดำน้ำล่าสมบัติ';
  active=dialog;
  shortcut.disabled=true;
  shortcut.hidden=bubbles.hidden=button.hidden=true;
  let finished=false,rewardMessage='',rewards;
  function close(){
   if(active!==dialog)return;
   active=null;
   window.removeEventListener('message',connectFile);
   channel?.close();
   dialog.close();
   dialog.remove();
   JumpingFish.suspend(false);
   if(cam)update(cam.cx,cam.cy,cam.width,cam.w,cam.h);
   hint(rewardMessage);
   if(rewards)flyRewards(rewards);
  }
  scene.diveSession={
   get coins(){return CurrencyManager.get('coin',game)},
   finish(cargo){
    if(finished||active!==dialog||state!==game||game.diveArea!==point)throw Error('Inactive dive');
    const previous=CurrencyManager.get('coin',game);
    if(cargo?.coins)CurrencyManager.add('coin',cargo.coins,game);
    game.diveArea=null;
    if(!save()){
     game.coins=previous;
     game.diveArea=point;
     throw Error('Cannot save dive');
    }
    try{
     const wallet=cargo?DiveInventory.deposit(cargo):null;
     if(cargo)rewardMessage='เก็บเข้าหีบแล้ว • '+DiveInventory.summary(cargo);
     if(wallet)wallet.coins=CurrencyManager.get('coin',game);
     CurrencyManager.refreshHUD();
     if(cargo)rewards={...cargo};
     finished=true;
     return wallet;
    }catch(error){
     game.coins=previous;
     game.diveArea=point;
     save();
     throw error;
    }
   },
   leave(){if(finished)close()}
  };
  // เมื่อเปิดผ่าน file: เบราว์เซอร์อาจไม่ให้ iframe อ่าน frameElement ของแผนที่
  let channel;
  function connectFile(event){
   if(event.source!==scene.contentWindow||event.origin!=='null'||event.data!=='dive-connect'||!event.ports[0])return;
   channel?.close();
   channel=event.ports[0];
   channel.onmessage=({data})=>{
    if(data?.type==='leave')return scene.diveSession.leave();
    if(data?.type!=='finish')return;
    try{
     const wallet=scene.diveSession.finish(data.cargo);
     channel.postMessage({ok:true,wallet});
    }catch{channel.postMessage({ok:false})}
   };
   try{channel.postMessage({wallet:{...DiveInventory.read(),coins:scene.diveSession.coins}})}
   catch{channel.postMessage({wallet:null})}
  }
  const localFile=location.protocol==='file:';
  if(localFile)window.addEventListener('message',connectFile);
  dialog.oncancel=e=>{e.preventDefault();if(finished)close()};
  scene.src=(typeof PirateShopEngine==='undefined'?url=>url:PirateShopEngine.sceneUrl)('minigames/treasure-dive.html'+(localFile?'?mapDive=1':''));
  dialog.append(scene);
  document.body.append(dialog);
  dialog.showModal();
  JumpingFish.suspend(true);
  scene.onload=()=>{
   if(!localFile&&!scene.contentDocument?.querySelector('[data-game-stage] #waterGrid')){
    close();
    hint('เปิดเกมดำน้ำไม่ได้ ลองใหม่อีกครั้ง');
   }else scene.contentWindow.focus();
  };
 }
 bubbles.onclick=button.onclick=shortcut.onclick=open;
 return {place,update};
})();
