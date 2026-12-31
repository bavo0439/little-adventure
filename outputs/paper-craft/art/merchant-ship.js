// Patrolling merchant ships on Pirate Map (1-2 ships) with Phase 8 validated raid reward bridge.
const MerchantShip=(()=>{
  const {speed,hintSize,fleeMessage,respawnMin,respawnSpan,raidRadius,retryMs,singleShipChance,fleeMultiplier}=MerchantRaidConfig.MAP;
  // Keep the animated pivot and all water effects live. Reuse one vector image across the fleet.
  const hull=`
      <path d="M-24-40L-22-182M38-46L42-160M-62-56L-112-80" stroke="#7f4318" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M-22-182L-48-168L-22-162Z" fill="#2c8f7e" stroke="#1c5c52" stroke-width="2" stroke-linejoin="round"/>
      <path d="M42-160L18-148L42-142Z" fill="#f7e8c4" stroke="#85501f" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-54-160L8-158Q-8-132 10-108L-56-112Q-70-136-54-160Z" fill="#fff5db" stroke="#2d3b38" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M-36-159Q-48-136-38-111L-22-110Q-32-135-20-159ZM-4-158Q-16-134-6-109L6-109Q-4-133 7-158Z" fill="#2e9b88"/>
      <path d="M-64-102L14-98Q-10-70 12-44L-66-48Q-86-75-64-102Z" fill="#fff5db" stroke="#2d3b38" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M-42-101Q-60-74-44-47L-26-46Q-42-73-24-100ZM-6-99Q-24-72-8-45L6-45Q-10-71 8-98Z" fill="#2e9b88"/>
      <path d="M18-136L68-134Q54-108 68-82L16-86Q2-110 18-136Z" fill="#fff5db" stroke="#2d3b38" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M36-135Q24-110 36-85L52-84Q40-109 52-134Z" fill="#2e9b88"/>
      <path d="M-58-160L12-158M-68-102L18-98M-68-48L15-44M14-136L72-134M12-86L72-82" stroke="#96501f" stroke-width="4" stroke-linecap="round"/>
      <path d="M-18-56H12V-30H-18ZM-4-56V-30M-18-43H12" fill="#d9943e" stroke="#6f3915" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M8-64H30V-40H8ZM19-64V-40M8-52H30" fill="#c77a2b" stroke="#6f3915" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="-26" cy="-42" rx="9" ry="11" fill="#b45a24" stroke="#5d2d12" stroke-width="2"/>
      <path d="M-35-45H-17M-35-39H-17" stroke="#3c2f36" stroke-width="2.2"/>
      <path d="M44-66H92V-38H44Z" fill="#c87d32" stroke="#6b3816" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M38-64Q68-86 98-64L94-56H42Z" fill="#2c8f7e" stroke="#184f46" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="57" y="-56" width="16" height="11" rx="3" fill="#ffe694" stroke="#7c4819" stroke-width="2"/>
      <path d="M78-56V-41" stroke="#6b3816" stroke-width="2"/>
      <path d="M-94-52Q-52-36 0-38Q52-40 98-52L82-8Q46 8 0 8Q-58 8-82-18Z" fill="#a9521a" stroke="#6d3310" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-89-48Q-48-34 0-36Q48-38 92-48L78-12Q44 4 0 4Q-54 4-77-20Z" fill="#d9832c"/>
      <path d="M-82-27Q-10-16 80-27M-68-11Q0-3 66-12" fill="none" stroke="#994916" stroke-width="2"/>
      <path d="M-94-52Q-52-36 0-38Q52-40 98-52" fill="none" stroke="#ffcf48" stroke-width="7" stroke-linecap="round"/>
      <path d="M-90-54Q-50-39 0-41Q50-43 94-54" fill="none" stroke="#fff0a6" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="-62" cy="-34" r="4.2" fill="#462b22" stroke="#ffc64a" stroke-width="2"/>
      <circle cx="-44" cy="-31" r="4.2" fill="#462b22" stroke="#ffc64a" stroke-width="2"/>
      <circle cx="38" cy="-32" r="4.2" fill="#462b22" stroke="#ffc64a" stroke-width="2"/>
    `;
  const hullUrl="data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-120 -190 230 210">'+hull+'</svg>');
  const bodyMarkup=`<ellipse cy="3" rx="92" ry="15" fill="#02385980"/>
  <g class="merchantDirection">
    <g transform="scale(-1 1)"><g class="merchantFoam" fill="#defaff"><ellipse cx="-95" cy="3" rx="22" ry="5"/><ellipse cx="-126" cy="-8" rx="13" ry="4"/><circle cx="-144" cy="6" r="6"/></g></g>
    <g class="bob">${hull}</g>
    <use href="#wave" transform="translate(-40 5) scale(1.15 .72)"/>
    <g class="bowRipple">
    <use href="#wave" transform="translate(42 5) scale(1.2 .78)"/>
    <g class="bowWash" transform="translate(-66 4) scale(-1 1)"><g fill="#defaff"><path fill="#65c9de" d="M-20 1Q3-2 12-20Q11-6 31 0Q5 8-20 1Z"/><path d="M-20 1Q3-2 12-20Q11-6 31 0Q15 0 10-9Q2 1-20 1Z"/></g></g>
    </g>
  </g>`;
  const markup=`<g class="merchantShip" pointer-events="none" role="img" aria-label="เรือสินค้า">${bodyMarkup}</g>`;
  let fleet=[],edges=[],openWater=[],frame=null,last=0,dialogOpen=false,visitSeq=0,activeRaid=null;

  function pick(list){
    return list[Math.floor(Math.random()*list.length)];
  }
  function nextVisitId(){
    return 'raid-visit-'+(++visitSeq);
  }
  function waterClear(x,y){
    if(x<0||x>W||y<0||y>H)return false;
    return typeof Coast!=='undefined'&&Coast.water?Coast.water(x,y):true;
  }
  function linkClear(a,b){
    if(typeof clearLine==='function')return clearLine(a,b,waterClear);
    const steps=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/2));
    for(let j=1;j<=steps;j++){
      if(!waterClear(a.x+(b.x-a.x)*j/steps,a.y+(b.y-a.y)*j/steps))return false;
    }
    return true;
  }
  function buildPoints(){
    edges=[];
    openWater=[];
    const isSafe=(x,y)=>typeof safe!=='function'||safe(x,y);
    const pushPortal=(anchor,edge,side)=>{
      if(isSafe(anchor.x,anchor.y)&&waterClear(edge.x,edge.y)&&linkClear(anchor,edge)){
        edges.push({anchor,edge,side});
      }
    };
    for(let x=60;x<=W-60;x+=60){
      pushPortal({x,y:100},{x,y:0},'top');
      pushPortal({x,y:H-40},{x,y:H},'bottom');
    }
    for(let y=100;y<=H-40;y+=60){
      pushPortal({x:60,y},{x:0,y},'left');
      pushPortal({x:W-60,y},{x:W,y},'right');
    }
    for(let y=100;y<=H-40;y+=140){
      for(let x=120;x<=W-120;x+=140){
        if(isSafe(x,y))openWater.push({x,y});
      }
    }
  }
  function findEdgeRoute(startAnchor,excludeSide){
    if(!edges.length)return null;
    const candidates=excludeSide?edges.filter(p=>p.side!==excludeSide):edges;
    const pool=candidates.length?candidates:edges;
    for(let i=0;i<16;i++){
      const portal=pick(pool);
      if(Math.hypot(portal.anchor.x-startAnchor.x,portal.anchor.y-startAnchor.y)<300)continue;
      const route=typeof SeaRoutes!=='undefined'&&SeaRoutes.find?SeaRoutes.find(startAnchor,portal.anchor):[portal.anchor];
      if(route?.length)return [...route,{x:portal.edge.x,y:portal.edge.y}];
    }
    return null;
  }
  function resetVisit(boat){
    boat.visitId=nextVisitId();
    boat.challenge=null;
    boat.foodRoll=null;
    boat.raided=false;
    boat.fleeing=false;
  }
  function createVessel(index){
    const ns='http://www.w3.org/2000/svg';
    const el=document.createElementNS(ns,'g');
    el.id='merchantShip'+(index+1);
    el.classList.add('merchantShip');
    el.setAttribute('pointer-events','none');
    el.setAttribute('role','img');
    el.setAttribute('aria-label','เรือสินค้า');
    el.innerHTML=bodyMarkup;
    const pivot=el.querySelector('.bob');
    if(pivot?.replaceChildren){
      const image=document.createElementNS(ns,'image');
      image.setAttribute('x','-120');
      image.setAttribute('y','-190');
      image.setAttribute('width','230');
      image.setAttribute('height','210');
      image.onload=()=>pivot.replaceChildren(image);
      image.setAttribute('href',hullUrl);
    }
    const direction=el.querySelector('.merchantDirection');
    return {
      el,direction,pos:null,route:[],hidden:true,respawnAt:0,shownScale:null,
      visitId:nextVisitId(),challenge:null,raided:false,fleeing:false
    };
  }
  function hide(boat,now){
    boat.hidden=true;
    boat.route=[];
    boat.fleeing=false;
    boat.respawnAt=now+respawnMin+Math.random()*respawnSpan;
    boat.el.style.display='none';
  }
  function spawnFromEdge(boat,now){
    if(!edges.length){boat.respawnAt=now+retryMs;return}
    for(let i=0;i<16;i++){
      const entry=pick(edges);
      const route=findEdgeRoute(entry.anchor,entry.side);
      if(!route?.length)continue;
      resetVisit(boat);
      boat.pos={x:entry.edge.x,y:entry.edge.y};
      boat.route=[{x:entry.anchor.x,y:entry.anchor.y},...route];
      boat.hidden=false;
      boat.el.style.display='';
      paint(boat);
      return;
    }
    boat.respawnAt=now+retryMs;
  }
  function paint(boat){
    if(!boat.pos||boat.hidden)return;
    if(cam&&(Math.abs(boat.pos.x-cam.cx)>cam.width/2+140||Math.abs(boat.pos.y-cam.cy)>cam.height/2+140)){
      if(boat.el.style.display!=='none')boat.el.style.display='none';
      return;
    }
    if(boat.el.style.display==='none')boat.el.style.display='';
    if(boat.route.length){
      const dx=boat.route[0].x-boat.pos.x;
      if(Math.abs(dx)>1){
        // Artwork faces left by default: scaleX=1 faces left, scaleX=-1 faces right.
        const scaleX=dx<0?1:-1;
        if(boat.shownScale!==scaleX){
          boat.direction.setAttribute('transform','scale('+scaleX+' 1)');
          boat.shownScale=scaleX;
        }
      }
    }
    at(boat.el,boat.pos.x,boat.pos.y,.46);
  }
  function isEligible(boat){
    return !!boat&&!boat.hidden&&!boat.raided&&!boat.fleeing&&!!boat.pos;
  }
  function inRange(s,p){
    return !!s&&!!p&&Math.hypot(s.x-p.x,s.y-p.y)<=raidRadius&&
      (typeof clearLine!=='function'||clearLine(s,p));
  }
  function findNearestEligible(s=typeof state!=='undefined'?state:null){
    if(!s||land||s.ashore!=null||dialogOpen)return null;
    let best=null,bestDist=Infinity;
    for(const boat of fleet){
      if(!isEligible(boat)||!inRange(s,boat.pos))continue;
      const d=Math.hypot(s.x-boat.pos.x,s.y-boat.pos.y);
      if(d<bestDist){bestDist=d;best=boat}
    }
    return best;
  }
  function near(s=typeof state!=='undefined'?state:null){
    return !!findNearestEligible(s);
  }
  function isLiveMainSave(){
    if(typeof Advanced!=='undefined'&&Advanced.active)return false;
    if(typeof FreeSail!=='undefined'&&FreeSail.active)return false;
    if(typeof fishingDemo!=='undefined'&&fishingDemo)return false;
    if(typeof BossScene!=='undefined'&&BossScene.preview)return false;
    return true;
  }
  function getRaidConfig(){
    return typeof MerchantRaidConfig!=='undefined'?MerchantRaidConfig.DEFAULT_CONFIG:null;
  }
  function getRaidDifficulty(){
    const cfg=getRaidConfig();
    const diff=(typeof state!=='undefined'&&state&&state.difficulty)||'normal';
    if(cfg&&cfg.difficulties&&cfg.difficulties[diff])return diff;
    return 'normal';
  }
  function ensureChallenge(boat){
    const cfg=getRaidConfig();
    if(boat.challenge&&cfg?.map?.keepChallengeOnBack!==false)return boat.challenge;
    if(typeof MerchantRaidGenerator==='undefined'||typeof MerchantRaidItems==='undefined'||!cfg){
      return null;
    }
    const difficulty=getRaidDifficulty();
    const rng=typeof GameRandom!=='undefined'?GameRandom:undefined;
    const generated=MerchantRaidGenerator.generateChallenge({
      difficulty,
      config:cfg,
      catalog:MerchantRaidItems.DEFAULT_ITEMS,
      rng
    });
    boat.challenge=generated;
    return generated;
  }
  function cloneChallenge(ch){
    if(!ch)return null;
    return {
      difficulty:ch.difficulty,
      capacity:ch.capacity,
      items:ch.items.map(x=>({...x}))
    };
  }
  function handleClaim(raidCtx,payload){
    const cfg=getRaidConfig();
    if(!raidCtx||!activeRaid||activeRaid!==raidCtx||raidCtx.closed||raidCtx.phase!=='raid'){
      return {ok:false,reason:'stale_session'};
    }
    const lockedBoat=raidCtx.boat;
    const lockedVisitId=raidCtx.visitId;
    if(!fleet.includes(lockedBoat)||lockedBoat.visitId!==lockedVisitId){
      return {ok:false,reason:'stale_visit'};
    }
    if(cfg?.map?.rewardOncePerVisit!==false&&lockedBoat.raided){
      return {ok:false,reason:'already_claimed'};
    }
    if(raidCtx.claimInFlight){
      return {ok:false,reason:'in_flight'};
    }
    if(!payload||payload.visitId!==lockedVisitId||!Array.isArray(payload.selectedIds)){
      return {ok:false,reason:'invalid_payload'};
    }
    const challenge=lockedBoat.challenge;
    if(!challenge||typeof MerchantRaidEngine==='undefined'||!cfg){
      return {ok:false,reason:'missing_engine'};
    }
    raidCtx.claimInFlight=true;
    try{
      // Strictly validate selectedIds against parent-owned challenge (never trust child totals/coins).
      const validIds=new Set(challenge.items.map(x=>x.id));
      const seen=new Set();
      const selectedIds=[];
      for(const id of payload.selectedIds){
        if(typeof id!=='string'||!validIds.has(id)||seen.has(id)){
          return {ok:false,reason:'invalid_selection'};
        }
        seen.add(id);
        selectedIds.push(id);
      }
      if(selectedIds.length<(cfg.rules?.minItemsToConfirm??1)){
        return {ok:false,reason:'empty_selection'};
      }
      // Reuse parent-cached challenge.solution during evaluation.
      const parentState=MerchantRaidEngine.createState({
        difficulty:challenge.difficulty,
        capacity:challenge.capacity,
        items:challenge.items,
        solution:challenge.solution,
        selectedIds,
        visitId:lockedVisitId
      },cfg);
      const totals=MerchantRaidEngine.getTotals(parentState.items,parentState.selectedIds,parentState.capacity);
      if(!cfg.rules?.allowOverweight&&totals.isOverweight){
        return {ok:false,reason:'overweight'};
      }
      // Keep the same roll across retries for this visit.
      lockedBoat.foodRoll??=GameRandom.next();
      const official=MerchantRaidEngine.evaluate(parentState,cfg,lockedBoat.foodRoll);

      if(isLiveMainSave()){
        // Stage on a copy and write BEFORE mutating real state or granting rewards.
        if(typeof CurrencyManager==='undefined'||typeof SaveManager==='undefined'||typeof DiveInventory==='undefined'){
          return {ok:false,reason:'save_unavailable',message:'บันทึกเหรียญไม่สำเร็จ ลองกดยืนยันอีกครั้งได้',retryable:true};
        }
        const staged={...state};
        if(state.crew)staged.crew={...state.crew};
        let saved=false;
        try{
          CurrencyManager.add('coin',official.coinsEarned,staged);
          CurrencyManager.add('food',official.foodEarned,staged);
          if(typeof RoyalNavy!=='undefined')RoyalNavy.stageRaid(staged);
          if(SaveManager.write(staged)===true){
            try{
              DiveInventory.deposit({...DiveInventory.empty(),silver:official.totalValue});
              saved=true;
            }catch{
              // Restore the previous Coin and food balances if the separate chest write failed.
              SaveManager.write(state);
            }
          }
        }catch{
          saved=false;
        }
        if(!saved){
          return {
            ok:false,
            reason:'save_failed',
            message:'บันทึกเหรียญไม่สำเร็จ ลองกดยืนยันอีกครั้งได้',
            retryable:true
          };
        }
        // Mark raided immediately after write succeeds, BEFORE refreshHUD.
        if(cfg.map?.rewardOncePerVisit!==false)lockedBoat.raided=true;
        if(staged.navy)state.navy=staged.navy;
        state.coins=staged.coins;
        (state.crew??={}).food=staged.crew.food;
        CurrencyManager.refreshHUD();
        return {ok:true,committed:true,saved:true,demo:false,result:official};
      }

      // Detached mode (Advanced / FreeSail / fishingDemo / BossScene.preview): never mutate main save.
      if(cfg.map?.rewardOncePerVisit!==false)lockedBoat.raided=true;
      return {ok:true,committed:false,saved:false,demo:true,result:official};
    }finally{
      raidCtx.claimInFlight=false;
    }
  }
  function updateButton(){
    const btn=document.getElementById('merchantRaidBtn');
    if(!btn)return;
    const boat=findNearestEligible();
    if(!boat||!cam?.w||!cam.h||document.hidden){
      if(!btn.hidden)btn.hidden=true;
      return;
    }
    // Use the visible camera, not the padded SVG surface. No layout reads per tick.
    const scale=cam.w/cam.width;
    const x=cam.w/2+(boat.pos.x-cam.cx)*scale;
    const y=cam.h/2+(boat.pos.y-cam.cy)*scale;
    if(x<0||x>cam.w||y<0||y>cam.h){
      btn.hidden=true;
      return;
    }
    const margin=Math.ceil(hintSize/2)+4, offset=margin+52*scale;
    // Keep the same anchor when the player crosses the merchant or the camera pans.
    const left=Math.max(margin,Math.min(cam.w-margin,x+offset));
    const top=Math.max(margin,Math.min(cam.h-margin,y-36*scale));
    const transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px) translate(-50%,-50%)';
    if(btn.style.transform!==transform)btn.style.transform=transform;
    if(btn.hidden)btn.hidden=false;
  }
  function suspendMap(){
    const viewport=document.querySelector?.('.seaViewport');
    if(!viewport)return;
    const map=viewport.querySelector?.('svg');
    const resume=map?.pauseAnimations&&!map.animationsPaused?.();
    if(resume)map.pauseAnimations();
    const display=viewport.style.display;
    viewport.style.display='none';
    if(typeof JumpingFish!=='undefined'&&JumpingFish.suspend)JumpingFish.suspend(true);
    return ()=>{
      viewport.style.display=display;
      if(resume)map.unpauseAnimations();
      if(typeof JumpingFish!=='undefined'&&JumpingFish.suspend)JumpingFish.suspend(false);
    };
  }
  function openRaid(){
    const targetBoat=findNearestEligible();
    if(dialogOpen||!targetBoat)return false;
    const challenge=ensureChallenge(targetBoat);
    dialogOpen=true;
    updateButton();
    if(typeof pausePlay==='function')pausePlay();
    const dialog=document.createElement('dialog');
    const scene=document.createElement('iframe');
    dialog.style.cssText='padding:0;border:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#10223a';
    scene.style.cssText='display:block;width:100%;height:100%;border:0';
    scene.title='ปล้นเรือสินค้า';

    const lockedBoat=targetBoat;
    const lockedVisitId=targetBoat.visitId;
    const difficulty=challenge?.difficulty||getRaidDifficulty();
    const raidCtx={boat:lockedBoat,visitId:lockedVisitId,phase:'chase',closed:false,claimInFlight:false};
    activeRaid=raidCtx;

    if(typeof GameSound!=='undefined')scene.raidSound=GameSound;
    scene.raidSession=null;

    function attachRaidSession(){
      if(!challenge)return;
      scene.raidSession={
        mode:'map',
        visitId:lockedVisitId,
        difficulty:challenge.difficulty,
        challenge:cloneChallenge(challenge),
        liveReward:isLiveMainSave(),
        claim:payload=>handleClaim(raidCtx,payload)
      };
    }

    function handleChaseResult(result,visitId){
      if(raidCtx.closed||activeRaid!==raidCtx||raidCtx.phase!=='chase'){
        return {ok:false,reason:'stale_phase'};
      }
      if(!fleet.includes(lockedBoat)||lockedBoat.visitId!==lockedVisitId||visitId!==lockedVisitId){
        return {ok:false,reason:'invalid_visit'};
      }
      if(result==='caught'){
        raidCtx.phase='raid';
        attachRaidSession();
        scene.title='ปล้นเรือสินค้า';
        scene.src='minigames/merchant-raid.html?from=map&visitId='+encodeURIComponent(lockedVisitId)+'&difficulty='+encodeURIComponent(difficulty);
        return {ok:true,phase:'raid'};
      }
      if(result==='timeout'){
        raidCtx.phase='closed';
        scene.leave();
        return {ok:true,phase:'timeout'};
      }
      if(result==='back'){
        raidCtx.phase='closed';
        scene.leave();
        return {ok:true,phase:'back'};
      }
      return {ok:false,reason:'invalid_result'};
    }

    scene.title='ไล่จับเรือสินค้า';
    scene.finishChase=(result,visitId)=>handleChaseResult(result,visitId);
    scene.src='minigames/merchant-chase.html?from=map&visitId='+encodeURIComponent(lockedVisitId)+'&difficulty='+encodeURIComponent(difficulty);
    let restoreMap;
    function receiveMessage(event){
      const localFile=location.protocol==='file:'&&event.origin==='null';
      if(raidCtx.closed||activeRaid!==raidCtx||event.source!==scene.contentWindow||(!localFile&&event.origin!==location.origin))return;
      const data=event.data;
      const targetOrigin=localFile?'*':location.origin;
      if(data?.type==='merchant-raid-close'){
        scene.leave();
        return;
      }
      if(data?.type==='merchant-chase-result'){
        handleChaseResult(data.result,data.visitId);
        return;
      }
      if(raidCtx.phase!=='raid')return;
      if(data?.type==='merchant-raid-ready'&&challenge){
        scene.contentWindow?.postMessage?.({
          type:'merchant-raid-init',
          visitId:lockedVisitId,
          difficulty:challenge.difficulty,
          challenge:cloneChallenge(challenge),
          liveReward:isLiveMainSave()
        },targetOrigin);
        return;
      }
      if(data?.type==='merchant-raid-claim'){
        const res=handleClaim(raidCtx,data);
        scene.contentWindow?.postMessage?.({type:'merchant-raid-claim-result',visitId:lockedVisitId,...res},targetOrigin);
      }
    }
    scene.leave=()=>{
      if(raidCtx.closed)return;
      raidCtx.closed=true;
      scene.finishChase=null;
      scene.raidSound=null;
      scene.raidSession=null;
      window.removeEventListener?.('message',receiveMessage);
      try{dialog.close()}catch{}
      dialog.remove();
      restoreMap?.();
      restoreMap=null;
      activeRaid=null;
      dialogOpen=false;
      roundClosed=true;
      for(const boat of fleet)if(!boat.hidden)boat.fleeing=true;
      last=performance.now();
      updateButton();
      if(typeof speak==='function')speak(fleeMessage);
    };
    window.addEventListener?.('message',receiveMessage);
    dialog.oncancel=e=>{e.preventDefault();scene.leave()};
    dialog.append(scene);
    document.body.append(dialog);
    dialog.showModal();
    if(typeof GameSound!=='undefined')GameSound.shipBell?.();
    restoreMap=suspendMap();
    if(isLiveMainSave()){
      state.merchantRaidIsland=roundIsland;
      if(typeof save==='function')save();
    }
    return true;
  }
  function bindButton(){
    const btn=document.getElementById('merchantRaidBtn');
    if(!btn)return;
    btn.style.width=btn.style.height=hintSize+'px';
    btn.onclick=e=>{e?.stopPropagation?.();openRaid()};
  }
  function tick(now){
    frame=requestAnimationFrame(tick);
    const elapsed=Math.max(0,now-last);
    last=now;
    if(dialogOpen){updateButton();return}
    if(land||document.hidden){
      for(const boat of fleet)if(boat.el.style.display!=='none')boat.el.style.display='none';
      updateButton();
      return;
    }
    syncRound(now);
    for(const boat of fleet){
      if(boat.hidden){
        if(!roundClosed&&now>=boat.respawnAt)spawnFromEdge(boat,now);
        continue;
      }
      if(!boat.route.length){hide(boat,now);continue}
      const boatSpeed=boat.fleeing?speed*fleeMultiplier:speed;
      advanceShip(boat.pos,boat.route,boatSpeed,elapsed,null);
      if(!boat.route.length){hide(boat,now);continue}
      paint(boat);
    }
    updateButton();
  }
  function stop(){
    if(frame!==null){cancelAnimationFrame(frame);frame=null}
    const btn=document.getElementById('merchantRaidBtn');
    if(btn)btn.hidden=true;
  }
  let roundIsland=null,roundClosed=false;
  function syncRound(now){
    // n advances on departure, so the latest chest may be at n or n-1.
    const current=state.order?.[state.n];
    const chest=state.islands?.[current]?.open?current:state.order?.[state.n-1];
    // The optional opening round uses a key outside the island indices.
    const island=state.islands?.[chest]?.open?chest:state.merchantNow?'start':null;
    if(island==null||island===roundIsland)return;
    roundIsland=island;
    roundClosed=isLiveMainSave()&&state.merchantRaidIsland===island;
    const playerShip=document.getElementById('ship');
    const count=roundClosed?0:Math.random()<singleShipChance?1:2;
    while(fleet.length>count)fleet.pop().el.remove();
    if(!count)return;
    if(!edges.length)buildPoints();
    const used=[];
    for(let i=0;i<count;i++){
      let boat=fleet[i];
      if(!boat){
        boat=createVessel(i);
        playerShip.before(boat.el);
        fleet.push(boat);
      }else{
        resetVisit(boat);
        boat.hidden=true;
        boat.el.style.display='none';
      }
      const pool=openWater.filter(p=>(typeof state==='undefined'||!state||Math.hypot(p.x-state.x,p.y-state.y)>160)&&used.every(u=>Math.hypot(p.x-u.x,p.y-u.y)>240));
      let placed=false;
      if(pool.length){
        for(let t=0;t<10;t++){
          const start=pick(pool);
          const route=findEdgeRoute(start,null);
          if(!route?.length)continue;
          boat.pos={x:start.x,y:start.y};
          boat.route=route;
          boat.hidden=false;
          used.push(boat.pos);
          paint(boat);
          placed=true;
          break;
        }
      }
      if(!placed)spawnFromEdge(boat,now);
    }
  }
  function place(){
    stop();
    if(!document.getElementById('ship'))return null;
    for(const old of document.querySelectorAll('.merchantShip'))old.remove();
    fleet=[];
    edges=[];
    roundIsland=null;
    roundClosed=false;
    last=performance.now();
    syncRound(last);
    bindButton();
    updateButton();
    frame=requestAnimationFrame(tick);
    return fleet.map(b=>b.pos?{...b.pos}:null);
  }
  return {
    markup,place,stop,near,openRaid,raidRadius,isLiveMainSave
  };
})();
