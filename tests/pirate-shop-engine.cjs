const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const same=(a,b)=>assert.deepEqual(structuredClone(a),b);

const files=[
  'outputs/paper-craft/core/currency-manager.js',
  'outputs/paper-craft/core/save-manager.js',
  'outputs/paper-craft/art/little-hero.js',
  'outputs/paper-craft/art/pirate-mirror.js',
  'outputs/paper-craft/gameplay/pirate-shop-config.js',
  'outputs/paper-craft/gameplay/pirate-shop-engine.js'
];
const combined=files.map(f=>fs.readFileSync(f,'utf8')).join('\n')
  +'\nObject.assign(globalThis,{CurrencyManager,SaveManager,LittleHero,PirateMirror,PirateShopConfig,PirateShopEngine});';

function baseSave(overrides={}){
  return {
    islands:Array.from({length:5},()=>({s:1,unit:1})),
    mapVersion:4,
    order:[1,3,0,2],
    life:5,
    difficulty:'normal',
    coins:500,
    stars:12,
    crew:{fish:2,food:3.5},
    ...overrides
  };
}

function makeEnv({initial=baseSave(),advanced=false,preview=false,full=false,writeSpy=null}={}){
  const storage=new Map([['pirate-paper-v3',JSON.stringify(initial)]]);
  const warnings=[];
  const dom={
    coinCount:{textContent:''},
    armedKid:{innerHTML:''},
    walkingKid:{innerHTML:'',attrs:{},setAttribute(k,v){this.attrs[k]=v;}}
  };
  const ctx={
    BossScene:{preview},
    Advanced:{active:advanced},
    FreeSail:{active:false},
    levels:{easy:{},normal:{},hard:{}},
    TravelFoodConfig:{distancePerTick:100,tenthsPerTick:1},
    state:JSON.parse(JSON.stringify(initial)),
    console:{error:(msg,err)=>warnings.push({msg,err})},
    document:{
      getElementById(id){
        if(id==='kid')return {querySelector:sel=>dom[sel.slice(1)]};
        return id==='coinCount'?dom.coinCount:null;
      },
      querySelector(){return null;},
      createElement(){return {setAttribute(){},id:'',textContent:''};},
      body:{append(){}}
    },
    localStorage:{
      getItem(k){return storage.has(k)?storage.get(k):null;},
      setItem(k,v){
        if(writeSpy) writeSpy(k,v);
        if(full) throw Error('quota exceeded');
        storage.set(k,v);
      }
    }
  };
  vm.createContext(ctx);
  vm.runInContext(combined,ctx);
  return {ctx,storage,warnings,dom};
}

// 1. Prices and starter catalog match confirmed specs.
{
  const {ctx}=makeEnv();
  const cfg=ctx.PirateShopConfig;
  assert.equal(cfg.defaultLook.outfit,'deckhand');
  assert.equal(cfg.defaultLook.hat,'none');
  assert.equal(cfg.items.hat.none.price,0);
  assert.equal(cfg.items.hat.mate.price,50);
  assert.equal(cfg.items.hat.captain.price,100);
  assert.equal(cfg.items.hat.legend.price,200);
  assert.equal(cfg.items.outfit.deckhand.price,0);
  assert.equal(cfg.items.outfit.mate.price,100);
  assert.equal(cfg.items.outfit.captain.price,200);
  assert.equal(cfg.items.outfit.legend.price,400);
}

// 2. New game and legacy save without wardrobe default to deckhand/none and preserve gold.
{
  const {ctx}=makeEnv({initial:baseSave({coins:345})});
  const w=ctx.PirateShopEngine.getWardrobe();
  same(w.equipped,{outfit:'deckhand',hat:'none',weapon:'none',boots:'deckhand'});
  same(w.owned.outfit,['deckhand']);
  same(w.owned.hat,['none']);
  assert.equal(ctx.state.coins,345);
  assert.equal(ctx.state.wardrobe,undefined,'reading legacy save must not mutate it');
}

// 3. Skip-tier purchase works, deducts exact gold, equips only purchased slot, prevents duplicate buy.
{
  const {ctx,storage,dom}=makeEnv({initial:baseSave({coins:600})});
  // Buy legend hat (200) directly without buying mate/captain.
  const r1=ctx.PirateShopEngine.purchaseItem('hat','legend');
  assert.equal(r1.ok,true);
  assert.equal(r1.debited,200);
  assert.equal(ctx.state.coins,400);
  same(ctx.state.wardrobe.equipped,{outfit:'deckhand',hat:'legend',weapon:'none',boots:'deckhand'});
  same(ctx.state.wardrobe.owned.hat,['none','legend']);
  assert.equal(dom.coinCount.textContent,'400');
  assert.equal(dom.walkingKid.attrs['data-hat'],'legend');
  assert.equal(dom.walkingKid.attrs['data-outfit'],'deckhand');

  // Verify persisted atomically in storage.
  const saved=JSON.parse(storage.get('pirate-paper-v3'));
  assert.equal(saved.coins,400);
  same(saved.wardrobe.equipped,{outfit:'deckhand',hat:'legend',weapon:'none',boots:'deckhand'});

  // Duplicate purchase rejected without deducting gold.
  const dup=ctx.PirateShopEngine.purchaseItem('hat','legend');
  assert.equal(dup.ok,false);
  assert.equal(dup.reason,'already-owned');
  assert.equal(ctx.state.coins,400);

  // Buy legend outfit (400) directly with exact balance -> gold becomes 0.
  const r2=ctx.PirateShopEngine.purchaseItem('outfit','legend');
  assert.equal(r2.ok,true);
  assert.equal(ctx.state.coins,0);
  same(ctx.state.wardrobe.equipped,{outfit:'legend',hat:'legend',weapon:'none',boots:'deckhand'});
  assert.equal(ctx.PirateShopEngine.isOwned('outfit','mate'),false);
  assert.equal(ctx.PirateShopEngine.isOwned('hat','mate'),false);
}

// 4. Insufficient coins rejected; starter items cannot be purchased.
{
  const {ctx}=makeEnv({initial:baseSave({coins:49})});
  const res=ctx.PirateShopEngine.purchaseItem('hat','mate');
  assert.equal(res.ok,false);
  assert.equal(res.reason,'insufficient-coins');
  assert.equal(ctx.state.coins,49);
  assert.equal(ctx.PirateShopEngine.isOwned('hat','mate'),false);
  const starter=ctx.PirateShopEngine.purchaseItem('outfit','deckhand');
  assert.equal(starter.ok,false);
  assert.equal(starter.reason,'already-owned');
}

// 5. Free equip owned items, unequip hat, reject equipping unowned items.
{
  const {ctx}=makeEnv({initial:baseSave({coins:150})});
  assert.equal(ctx.PirateShopEngine.purchaseItem('hat','mate').ok,true);
  assert.equal(ctx.state.coins,100);
  // Remove hat -> free
  const rem=ctx.PirateShopEngine.removeHat();
  assert.equal(rem.ok,true);
  same(ctx.state.wardrobe.equipped,{outfit:'deckhand',hat:'none',weapon:'none',boots:'deckhand'});
  assert.equal(ctx.state.coins,100);
  // Re-equip owned hat -> free
  const eq=ctx.PirateShopEngine.equipItem('hat','mate');
  assert.equal(eq.ok,true);
  assert.equal(ctx.state.coins,100);
  // Unowned outfit -> rejected
  const bad=ctx.PirateShopEngine.equipItem('outfit','captain');
  assert.equal(bad.ok,false);
  assert.equal(bad.reason,'not-owned');
  assert.equal(ctx.state.wardrobe.equipped.outfit,'deckhand');
}

// 6. Atomic write failure leaves gold, ownership, equipped state, and storage untouched.
{
  const initial=baseSave({coins:300});
  const {ctx,storage,warnings}=makeEnv({initial,full:true});
  const before=storage.get('pirate-paper-v3');
  const res=ctx.PirateShopEngine.purchaseItem('outfit','captain');
  assert.equal(res.ok,false);
  assert.equal(res.reason,'save-failed');
  assert.equal(ctx.state.coins,300);
  assert.equal(ctx.PirateShopEngine.isOwned('outfit','captain'),false);
  same(ctx.PirateShopEngine.getEquipped(),{outfit:'deckhand',hat:'none',weapon:'none',boots:'deckhand'});
  assert.equal(storage.get('pirate-paper-v3'),before);
  assert.equal(warnings.length,1);
}

// 7. Preview is strictly isolated and never mutates state, coins, or storage.
{
  let writes=0;
  const {ctx}=makeEnv({initial:baseSave({coins:120}),writeSpy:()=>{writes++;}});
  const p0=ctx.PirateShopEngine.createPreview();
  const p1=ctx.PirateShopEngine.setPreviewItem(p0,'outfit','legend');
  const p2=ctx.PirateShopEngine.setPreviewItem(p1,'hat','mate');
  same(p0,{outfit:'deckhand',hat:'none',weapon:'none',boots:'deckhand'});
  same(p2,{outfit:'legend',hat:'mate',weapon:'none',boots:'deckhand'});
  const summary=ctx.PirateShopEngine.previewSummary(p2);
  assert.equal(summary.totalPrice,450);
  assert.equal(summary.canAffordAll,false);
  same(ctx.PirateShopEngine.getEquipped(),{outfit:'deckhand',hat:'none',weapon:'none',boots:'deckhand'});
  assert.equal(ctx.state.coins,120);
  assert.equal(writes,0);
}

// 8. Advanced/detached mode cannot write to main save.
{
  let writes=0;
  const {ctx}=makeEnv({initial:baseSave({coins:500}),advanced:true,writeSpy:()=>{writes++;}});
  assert.equal(ctx.PirateShopEngine.isDetached(),true);
  const res=ctx.PirateShopEngine.purchaseItem('hat','legend');
  assert.equal(res.ok,false);
  assert.equal(res.reason,'save-failed');
  assert.equal(ctx.state.coins,500);
  assert.equal(writes,0);
}

// 9. Renderer API integration (LittleHero + PirateMirror) produces valid layered SVG.
{
  const {ctx}=makeEnv();
  const svg=ctx.PirateMirror.svg({outfit:'deckhand',hat:'none'},{prefix:'t_'});
  assert(svg.includes('data-outfit="deckhand"'));
  assert(svg.includes('data-hat="none"'));
  assert(svg.includes('base-bare-head.png'));
  assert(!svg.includes('captain-slim.png'));
  const cap=ctx.LittleHero.walking({outfit:'captain',hat:'captain'},{prefix:'w_'});
  assert(cap.includes('outfit-captain.png'));
  assert(cap.includes('captain-slim.png'));
  assert(ctx.LittleHero.hatThumbnail('none')===null);
  assert(ctx.LittleHero.hatThumbnail('legend').endsWith('legend-floating.png'));
}

// The hero is detached from document while sailing. Exercise mixed pairs and hat removal.
{
  const {ctx,dom}=makeEnv();
  const {LittleHero:hero,PirateShopEngine:shop}=ctx;
  for(const outfit of hero.OUTFITS)for(const hat of hero.HATS){
    ctx.state.wardrobe={owned:{outfit:[outfit],hat:[hat]},equipped:{outfit,hat}};
    assert(shop.refreshHero());
    const dive=hero.diving();
    for(const svg of [dom.armedKid.innerHTML,dom.walkingKid.innerHTML,hero.fallen(),dive.head]){
      assert(svg.includes('data-outfit="'+outfit+'" data-hat="'+hat+'"'));
      assert.equal(svg.includes('legend-full.png'),hat==='legend');
      assert.equal(svg.includes('captain-front.png'),hat==='captain');
      assert.equal(svg.includes('mate-fitted.png'),hat==='mate');
    }
    assert(dive.body.includes('../art/pirate-shop/outfit-'+outfit+'.png'));
    assert(dom.armedKid.innerHTML.includes('class="bladeHand"'));
    assert.equal(shop.sceneUrl('game?mapDive=1'),'game?mapDive=1&outfit='+outfit+'&hat='+hat);
  }
  ctx.Advanced.active=true;
  ctx.Advanced.pirateStore=()=>({read:()=>({ok:true,data:{}})});
  same(shop.sceneLook(),{outfit:'deckhand',hat:'none',weapon:'none',boots:'deckhand'});
}

{
 const {ctx}=makeEnv(), shop=ctx.PirateShopEngine;
 ctx.state.wardrobe={owned:{hat:['mate']},equipped:{hat:'mate'}};
 assert(!shop.getItem('weapon','captain'));
 assert(shop.purchaseItem('weapon','legend').ok);
 assert(shop.purchaseItem('boots','captain').ok);
 assert.equal(ctx.state.coins,200);
 same(shop.getEquipped(),{outfit:'deckhand',hat:'mate',weapon:'legend',boots:'captain'});
 const view=ctx.LittleHero.walking(shop.getEquipped());
 for(const file of ['weapons/legend-back','weapons/hand-front','boots/captain-left','boots/captain-right'])assert(view.includes(file));
 assert(shop.equipItem('weapon','none').ok);
 assert(shop.equipItem('boots','deckhand').ok);
 assert(!ctx.LittleHero.walking(shop.getEquipped()).includes('weapons/'));
 assert.equal(ctx.state.coins,200);
}

// Restart a voyage with every paid item owned, including unequipped gear.
{
  const {ctx}=makeEnv({initial:baseSave({coins:3000,crew:{round:1}})});
  const shop=ctx.PirateShopEngine;
  for(const slot of ctx.PirateShopConfig.slots){
    for(const item of shop.listItems(slot)){
      if(item.price>0)assert(shop.purchaseItem(slot,item.id).ok);
    }
  }
  assert(shop.equipItem('hat','none').ok);
  const before=structuredClone(ctx.SaveManager.load());
  Object.assign(ctx,{
    walking:0,cancelAnimationFrame(){},W:1,H:1,objects:{},fauna:{},
    PerspectiveQuiz:{deck:()=>[]},BackViewQuiz:{deck:()=>[]},ReflectionQuiz:{start:()=>[]},
    drawIslandAnimals:count=>Array(count).fill('animal'),
    Archipelago:{generate:(_,__,count)=>Array.from({length:count+1},()=>({unit:1,s:1}))},
    shuffle:items=>items,pick:items=>items[0]
  });
  ctx.fauna.animal=['animal','clue'];
  ctx.levels.normal={smallIslands:4,max:5};
  ctx.levels.easy={smallIslands:3,max:3};
  vm.runInContext(fs.readFileSync('outputs/paper-craft/core/game-state.js','utf8')
    +'\nfunction init(){save()} state=SaveManager.load();',ctx);
  for(const difficulty of ['normal','easy']){
    vm.runInContext(`restart('${difficulty}')`,ctx);
    const saved=ctx.SaveManager.load();
    assert.equal(saved.difficulty,difficulty);
    assert.equal(saved.coins,before.coins);
    same(saved.wardrobe,before.wardrobe);
  }
}

console.log('Pirate shop purchases, restart persistence, equip, rollback, preview isolation, Advanced guard and hero renderer OK');
