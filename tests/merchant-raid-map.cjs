// Permanent test suite for Merchant Raid Phase 8 map integration, rewards, save safety, spoof guards, and respawn.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');
const baseDir = path.join(rootDir, 'outputs/paper-craft');
const raidDir = path.join(baseDir, 'minigames/merchant-raid');
const shipSrc = fs.readFileSync(path.join(baseDir, 'art/merchant-ship.js'), 'utf8');
const indexHtml = fs.readFileSync(path.join(baseDir, 'index.html'), 'utf8');

function makeClassList() {
  const set = new Set();
  return {
    add: (...c) => c.forEach(x => set.add(x)),
    remove: (...c) => c.forEach(x => set.delete(x)),
    toggle: (c, force) => {
      const on = force !== undefined ? !!force : !set.has(c);
      if (on) set.add(c); else set.delete(c);
      return on;
    },
    contains: c => set.has(c)
  };
}

function makeEl(tag = 'g') {
  const listeners = new Map();
  return {
    tag,
    id: '',
    hidden: false,
    src: '',
    title: '',
    style: { cssText: '', display: '' },
    attrs: {},
    classList: makeClassList(),
    contentWindow: { postMessage() {} },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    querySelector() { return makeEl('g'); },
    before() {},
    append() {},
    remove() {},
    showModal() { this.open = true; },
    close() { this.open = false; },
    addEventListener(t, fn) {
      if (!listeners.has(t)) listeners.set(t, []);
      listeners.get(t).push(fn);
    },
    removeEventListener(t, fn) {
      if (!listeners.has(t)) return;
      listeners.set(t, listeners.get(t).filter(x => x !== fn));
    }
  };
}

function createMapEnv(opts = {}) {
  let nowMs = 1000;
  let saveCalls = 0;
  let addCalls = 0;
  let hudRefreshes = 0;
  let rafCallback = null;
  let messageListener = null;
  let lastCreatedDialog = null;
  let lastCreatedIframe = null;
  const raidBtn = makeEl('button');
  raidBtn.hidden = true;
  const playerShip = makeEl('g');
  const seaViewport = makeEl('div');
  seaViewport.querySelector = () => ({ pauseAnimations() {}, unpauseAnimations() {}, animationsPaused: () => false });

  const state = {
    n:0,order:[0,1],islands:[{open:!opts.start},{}],
    x: 500,
    y: 500,
    difficulty: opts.difficulty || 'normal',
    ashore: null,
    coins: opts.initialCoins ?? 10,
    crew: { fish: 0, food: 5.5 }
  };

  let saveBehavior = opts.saveBehavior || 'ok'; // 'ok' | 'false' | 'throw'
  let lastSavedData = null;

  const CurrencyManager = {
    get(id, data = state) {
      return id === 'coin' ? data.coins : (data.crew?.[id] || 0);
    },
    add(id, count, data = state) {
      addCalls++;
      if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid reward');
      if (id === 'food') return data.crew.food += count;
      data.coins = (data.coins || 0) + count;
      return data.coins;
    },
    refreshHUD() { hudRefreshes++; }
  };

  const SaveManager = {
    write(data) {
      saveCalls++;
      if (saveBehavior === 'throw') throw new Error('QuotaExceededError');
      if (saveBehavior === 'false') return false;
      lastSavedData = JSON.parse(JSON.stringify(data));
      return true;
    }
  };

  const ctx = {
    globalThis: null,
    W: 2450,
    H: 1470,
    land: false,
    cam: null,
    state,
    Advanced: { active: !!opts.advanced },
    FreeSail: { active: !!opts.freeSail },
    fishingDemo: !!opts.fishingDemo,
    BossScene: { preview: !!opts.bossPreview },
    GameSound: { coin() {}, hookSplash() {}, answer() {}, sail() {} },
    CurrencyManager,
    URLSearchParams,
    localStorage: {
      data: JSON.stringify({silver:7,gem:2,ring:1}),
      getItem() { return this.data; },
      setItem(key, data) { this.data = data; }
    },
    SaveManager,
    Coast: { water: (x, y) => x >= 0 && x <= 2450 && y >= 0 && y <= 1470 },
    SeaRoutes: { find: (a, b) => [{ x: b.x, y: b.y }] },
    clearLine: () => true,
    safe: (x, y) => x >= 60 && x <= 2390 && y >= 100 && y <= 1430,
    at() {},
    pausePlay() {},
    advanceShip(pos, route, spd, elapsed) {
      if (!route.length) return;
      const step = spd * (elapsed / 1000);
      const target = route[0];
      const dist = Math.hypot(target.x - pos.x, target.y - pos.y);
      if (step >= dist) {
        pos.x = target.x;
        pos.y = target.y;
        route.shift();
      } else {
        pos.x += ((target.x - pos.x) / dist) * step;
        pos.y += ((target.y - pos.y) / dist) * step;
      }
    },
    performance: { now: () => nowMs },
    requestAnimationFrame: fn => { rafCallback = fn; return 1; },
    cancelAnimationFrame() { rafCallback = null; },
    location: { protocol: opts.protocol || 'http:', origin: opts.origin || 'http://127.0.0.1:8080' },
    window: {
      addEventListener(t, fn) { if (t === 'message') messageListener = fn; },
      removeEventListener(t, fn) { if (t === 'message' && messageListener === fn) messageListener = null; }
    },
    document: {
      hidden: false,
      body: { append(el) { if (el.tag === 'dialog') lastCreatedDialog = el; } },
      getElementById: id => (id === 'ship' ? playerShip : id === 'merchantRaidBtn' ? raidBtn : null),
      querySelector: sel => (sel === '.seaViewport' ? seaViewport : null),
      querySelectorAll: () => [],
      createElement: tag => {
        const el = makeEl(tag);
        if (tag === 'iframe') lastCreatedIframe = el;
        return el;
      },
      createElementNS: (_, tag) => makeEl(tag)
    }
  };
  ctx.globalThis = ctx;

  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(baseDir, 'core/random.js'), 'utf8'), ctx);
  vm.runInContext('GameRandom.reset(2026);', ctx);
  for (const f of ['config.js', 'items.js', 'engine.js', 'generator.js']) {
    vm.runInContext(fs.readFileSync(path.join(raidDir, f), 'utf8'), ctx);
  }
  // Verify production export does NOT expose internal mutable fleet or findNearestEligible.
  for (const f of ['config.js','inventory.js']) {
    vm.runInContext(fs.readFileSync(path.join(baseDir, 'minigames/treasure-dive', f), 'utf8'), ctx);
  }
  vm.runInContext(shipSrc, ctx);
  const ProdShip = vm.runInContext('MerchantShip', ctx);
  assert.strictEqual(ProdShip._getFleet, undefined, 'Production must not export _getFleet');
  assert.strictEqual(ProdShip.findNearestEligible, undefined, 'Production must not export findNearestEligible');

  // Evaluate test-only accessor copy under a separate identifier without altering production.
  const testShipSrc = shipSrc
    .replace('const MerchantShip=(()=>{', 'const __TestMerchantShip=(()=>{')
    .replace(
      'return {\n    markup,place,stop,near,openRaid,raidRadius,isLiveMainSave\n  };',
      'return { markup,place,stop,near,openRaid,raidRadius,isLiveMainSave,__testNearest:findNearestEligible,__testFleet:()=>fleet };'
    );
  vm.runInContext(testShipSrc, ctx);
  const MerchantShip = vm.runInContext('__TestMerchantShip', ctx);
  const testCtx = ctx;

  // Place deterministic fleet of 2 ships (override VM's Math.random temporarily)
  vm.runInContext('var __origRand = Math.random; Math.random = () => 0.9;', testCtx);
  try {
    MerchantShip.place();
  } finally {
    vm.runInContext('Math.random = __origRand;', testCtx);
  }
  const fleet = MerchantShip.__testFleet();
  assert.strictEqual(fleet.length, opts.start?0:2);

  return {
    ctx: testCtx,
    state,
    raidBtn,
    MerchantShip,
    fleet,
    getIframe: () => lastCreatedIframe,
    getDialog: () => lastCreatedDialog,
    getMessageListener: () => messageListener,
    setSaveBehavior: b => { saveBehavior = b; },
    getStats: () => ({ saveCalls, addCalls, hudRefreshes, lastSavedData, coins: state.coins }),
    advanceTime: ms => {
      nowMs += ms;
      if (rafCallback) {
        const fn = rafCallback;
        fn(nowMs);
      }
    }
  };
}

function testMapIntegrationFullFlow() {
  const env = createMapEnv({ initialCoins: 10, difficulty: 'normal' });
  const [shipA, shipB] = env.fleet;

  // Position both within range: shipB is closer to player (500, 500)
  shipA.pos = { x: 640, y: 500 }; // dist 140
  shipB.pos = { x: 580, y: 500 }; // dist 80
  shipA.route = [{ x: 2450, y: 500 }];
  shipB.route = [{ x: 2450, y: 500 }];
  shipA.hidden = false;
  shipB.hidden = false;
  assert.strictEqual(env.MerchantShip.__testNearest(), shipB, 'Must pick nearest eligible ship');

  // 1) Open shipB -> starts in chase phase (NO raidSession yet, blocks ready/claim until caught!)
  assert.strictEqual(env.MerchantShip.openRaid(), true);
  const iframe1 = env.getIframe();
  assert.ok(iframe1.src.startsWith('minigames/merchant-chase.html?from=map&visitId='), 'Must open merchant-chase.html first');
  assert.strictEqual(iframe1.raidSession, null, 'raidSession must be null during chase phase');
  assert.ok(iframe1.raidSound, 'Shared GameSound attached');
  const visitB = shipB.visitId;
  // ready/claim must be ignored during chase phase
  const preChaseReplies = [];
  iframe1.contentWindow.postMessage = m => preChaseReplies.push(m);
  env.getMessageListener()({ source: iframe1.contentWindow, origin: 'http://127.0.0.1:8080', data: { type: 'merchant-raid-ready' } });
  env.getMessageListener()({ source: iframe1.contentWindow, origin: 'http://127.0.0.1:8080', data: { type: 'merchant-raid-claim', visitId: visitB, selectedIds: ['x'] } });
  assert.strictEqual(preChaseReplies.length, 0, 'Must ignore raid ready/claim during chase phase');
  // Wrong visitId / invalid result rejected
  assert.strictEqual(iframe1.finishChase('caught', 'wrong-visit').ok, false);
  assert.strictEqual(iframe1.finishChase('bogus', visitB).ok, false);
  // Catch shipB -> switches iframe to merchant-raid.html & attaches raidSession!
  const catchRes1 = iframe1.finishChase('caught', visitB);
  assert.strictEqual(catchRes1.ok, true);
  assert.ok(iframe1.src.startsWith('minigames/merchant-raid.html?from=map&visitId='), 'Must switch to merchant-raid.html after caught');
  assert.ok(iframe1.raidSession, 'raidSession attached after caught');
  assert.strictEqual(iframe1.raidSession.liveReward, true);
  // Duplicate finishChase after entering raid phase rejected
  assert.strictEqual(iframe1.finishChase('timeout', visitB).reason, 'stale_phase');
  const staleClaimFn = iframe1.raidSession.claim;
  const iframe2 = iframe1;
  const ch = iframe2.raidSession.challenge;
  const validPick = [ch.items[0].id];

  assert.strictEqual(env.getStats().saveCalls, 0);

  // 2) Spoof defenses: wrong visitId, duplicate, unknown, empty, overweight, fake coinsEarned ignored!
  assert.strictEqual(iframe2.raidSession.claim({ visitId: 'wrong-visit', selectedIds: validPick }).ok, false);
  assert.strictEqual(iframe2.raidSession.claim({ visitId: visitB, selectedIds: [ch.items[0].id, ch.items[0].id] }).reason, 'invalid_selection');
  assert.strictEqual(iframe2.raidSession.claim({ visitId: visitB, selectedIds: ['fake-id'] }).reason, 'invalid_selection');
  assert.strictEqual(iframe2.raidSession.claim({ visitId: visitB, selectedIds: [] }).reason, 'empty_selection');
  // Sum of ALL items exceeds capacity
  assert.strictEqual(
    iframe2.raidSession.claim({ visitId: visitB, selectedIds: ch.items.map(x => x.id) }).reason,
    'overweight'
  );

  // Wrong origin postMessage ignored
  let msgReplies = [];
  iframe2.contentWindow.postMessage = (m) => msgReplies.push(m);
  env.getMessageListener()({
    source: iframe2.contentWindow,
    origin: 'https://evil.example',
    data: { type: 'merchant-raid-claim', visitId: visitB, selectedIds: validPick }
  });
  assert.strictEqual(msgReplies.length, 0, 'Cross-origin message must be ignored');

  // 3) Save failure (returns false) -> balance unchanged, NOT raided, retry allowed!
  env.setSaveBehavior('false');
  const fail1 = iframe2.raidSession.claim({ visitId: visitB, selectedIds: validPick, coinsEarned: 99999, stars: 3 });
  const roll = shipB.foodRoll;
  assert.strictEqual(env.state.crew.food, 5.5);
  assert.strictEqual(fail1.ok, false);
  assert.strictEqual(fail1.reason, 'save_failed');
  assert.strictEqual(fail1.retryable, true);
  assert.strictEqual(env.getStats().coins, 10, 'Balance must NOT change on save failure');
  assert.strictEqual(shipB.raided, false, 'Ship must remain eligible after save failure');

  // 4) Save throw -> balance unchanged, NOT raided!
  env.setSaveBehavior('throw');
  const fail2 = iframe2.raidSession.claim({ visitId: visitB, selectedIds: validPick });
  assert.strictEqual(fail2.ok, false);
  assert.strictEqual(fail2.reason, 'save_failed');
  assert.strictEqual(env.getStats().coins, 10);
  assert.strictEqual(shipB.raided, false);

  // 5) Retry when save works -> official result computed by parent (ignores fake coinsEarned=99999!)
  env.setSaveBehavior('ok');
  const storage = env.ctx.localStorage;
  const writeChest = storage.setItem;
  storage.setItem = () => { throw Error('Full'); };
  assert.strictEqual(iframe2.raidSession.claim({ visitId: visitB, selectedIds: validPick }).ok, false);
  assert.strictEqual(env.getStats().lastSavedData.coins, 10);
  assert.strictEqual(shipB.raided, false);
  assert.strictEqual(env.getStats().lastSavedData.crew.food, 5.5);
  storage.setItem = writeChest;
  const okRes = iframe2.raidSession.claim({ visitId: visitB, selectedIds: validPick, coinsEarned: 99999, foodEarned: 99999, totalValue: 99999 });
  assert.strictEqual(okRes.ok, true);
  assert.ok(okRes.result.foodEarned >= 6 && okRes.result.foodEarned <= 12);
  assert.strictEqual(okRes.saved, true);
  assert.ok(okRes.result.coinsEarned > 0 && okRes.result.coinsEarned < 1000, 'Parent must ignore spoofed coinsEarned');
  assert.strictEqual(shipB.foodRoll, roll);
  assert.strictEqual(env.state.crew.food, 5.5 + okRes.result.foodEarned);
  assert.strictEqual(env.getStats().lastSavedData.crew.food, env.state.crew.food);
  assert.strictEqual(env.getStats().coins, 10 + okRes.result.stars);
  assert.deepStrictEqual(JSON.parse(storage.data), {silver:7 + okRes.result.totalValue, gem:2, ring:1});
  assert.strictEqual(env.getStats().lastSavedData.coins, 10 + okRes.result.coinsEarned);
  assert.strictEqual(env.getStats().hudRefreshes, 1);
  assert.strictEqual(shipB.raided, true);


  // 6) Duplicate claim on same visitId blocked!
  assert.strictEqual(iframe2.raidSession.claim({ visitId: visitB, selectedIds: validPick }).reason, 'already_claimed');
  assert.strictEqual(shipB.foodRoll, roll);
  assert.strictEqual(env.state.crew.food, 5.5 + okRes.result.foodEarned);
  assert.strictEqual(env.getStats().lastSavedData.crew.food, env.state.crew.food);
  assert.strictEqual(env.getStats().coins, 10 + okRes.result.stars);
  assert.deepStrictEqual(JSON.parse(storage.data), {silver:7 + okRes.result.totalValue, gem:2, ring:1});
  iframe2.leave();

  assert.strictEqual(staleClaimFn({ visitId: visitB, selectedIds: validPick }).reason, 'stale_session');
  assert.ok(shipA.fleeing && shipB.fleeing);
  assert.equal(env.MerchantShip.__testNearest(),null);
  shipB.route = [{ x: 2450, y: 500 }];
  let sawHidden = false;
  for (let i = 0; i < 15; i++) {
    env.advanceTime(1000);
    if (shipB.hidden) { sawHidden = true; break; }
  }
  assert.strictEqual(sawHidden, true, 'Fleeing ship must hide at edge');
  for (let i = 0; i < 12; i++) env.advanceTime(1000);
  assert.ok(shipB.hidden);
  env.MerchantShip.stop();
}

function testDetachedModesNeverTouchMainSave() {
  for (const flag of [{ advanced: true }, { freeSail: true }, { fishingDemo: true }, { bossPreview: true }]) {
    const env = createMapEnv({ initialCoins: 50, ...flag });
    const ship = env.fleet[0];
    ship.pos = { x: 540, y: 500 };
    ship.hidden = false;
    assert.strictEqual(env.MerchantShip.isLiveMainSave(), false);
    assert.strictEqual(env.MerchantShip.openRaid(), true);
    const iframe = env.getIframe();
    assert.strictEqual(iframe.raidSession, null, 'No raidSession before chase won');
    assert.strictEqual(iframe.finishChase('caught', ship.visitId).ok, true);
    assert.strictEqual(iframe.raidSession.liveReward, false);
    const res = iframe.raidSession.claim({
      visitId: iframe.raidSession.visitId,
      selectedIds: [iframe.raidSession.challenge.items[0].id]
    });
    assert.strictEqual(res.ok, true);
    assert.strictEqual(res.saved, false);
    assert.strictEqual(res.demo, true);
    assert.strictEqual(env.getStats().saveCalls, 0, 'Detached mode must never call SaveManager.write');
    assert.strictEqual(env.getStats().addCalls, 0, 'Detached mode must never call CurrencyManager.add');
    assert.strictEqual(env.getStats().coins, 50);
    iframe.leave();
    env.MerchantShip.stop();
  }
}

function testControllerCompletedAndSaveFailRetry() {
  const controllerApi = require(path.join(raidDir, 'controller.js'));
  const configApi = require(path.join(raidDir, 'config.js'));
  const itemsApi = require(path.join(raidDir, 'items.js'));

  const fx = configApi.REFERENCE_FIXTURE;
  let mode = 'fail';
  const ctrl = controllerApi.createController({
    session: {
      mode: 'map',
      visitId: 'v-1',
      liveReward: true,
      challenge: { difficulty: 'normal', capacity: fx.capacity, items: fx.items.map(x => ({ ...x })) },
      claim(payload) {
        if (mode === 'fail') return { ok: false, reason: 'save_failed', message: 'บันทึกเหรียญไม่สำเร็จ ลองกดยืนยันอีกครั้งได้' };
        return {
          ok: true,
          saved: true,
          result: { totalWeight: 10, totalValue: 25, optimalValue: 25, optimalIds: ['fix-1', 'fix-3', 'fix-6'], optimalSets: [['fix-1', 'fix-3', 'fix-6']], ratio: 1, stars: 3, coinsEarned: 3, foodEarned: 11, tierLabel: 'Perfect', isPerfect: true }
        };
      }
    },
    config: configApi.DEFAULT_CONFIG,
    catalog: itemsApi.DEFAULT_ITEMS
  });

  ctrl.select('fix-1');
  ctrl.select('fix-3');
  ctrl.select('fix-6');
  ctrl.openConfirm();
  ctrl.startSail();
  const r1 = ctrl.finishSail();
  assert.strictEqual(r1.ok, false);
  assert.strictEqual(ctrl.getState().phase, 'confirming', 'Save failure returns to confirming for retry');
  assert.strictEqual(ctrl.getState().result, null, 'No result/optimal reveal on save failure');
  assert.strictEqual(ctrl.getSnapshot().claimStatus, 'failed');

  // Retry succeeds!
  mode = 'ok';
  ctrl.startSail();
  const r2 = ctrl.finishSail();
  assert.strictEqual(r2.ok, true);
  assert.strictEqual(r2.saved, true);
  assert.strictEqual(ctrl.getSnapshot().claimStatus, 'paid');
  assert.strictEqual(ctrl.getSnapshot().completed, true);
  assert.strictEqual(ctrl.closeResult().reason, 'already_completed', 'Cannot reopen completed map raid');

  // Async claimPending blocks concurrent finishSail/cancelConfirm/startSail while Promise is in flight
  let resolveAsync;
  const asyncCtrl = controllerApi.createController({
    session: {
      mode: 'map',
      visitId: 'v-async',
      liveReward: true,
      challenge: { difficulty: 'normal', capacity: fx.capacity, items: fx.items.map(x => ({ ...x })) },
      claim: () => new Promise(res => { resolveAsync = res; })
    },
    config: configApi.DEFAULT_CONFIG,
    catalog: itemsApi.DEFAULT_ITEMS
  });
  asyncCtrl.select('fix-1');
  asyncCtrl.openConfirm();
  asyncCtrl.startSail();
  assert.strictEqual(asyncCtrl.finishSail().pending, true);
  assert.strictEqual(asyncCtrl.getSnapshot().claimPending, true);
  assert.strictEqual(asyncCtrl.finishSail().reason, 'claim_in_flight');
  assert.strictEqual(asyncCtrl.cancelConfirm().reason, 'claim_in_flight');
  assert.strictEqual(asyncCtrl.startSail().reason, 'claim_in_flight');
  resolveAsync({
    ok: true,
    saved: true,
    result: { totalWeight: 2, totalValue: 6, optimalValue: 25, optimalIds: ['fix-1', 'fix-3', 'fix-6'], optimalSets: [['fix-1', 'fix-3', 'fix-6']], ratio: 6 / 25, stars: 1, coinsEarned: 1, foodEarned: 7, tierLabel: 'Keep Going', isPerfect: false }
  });

  // Verify ui.js checks visitId on claim-result and uses 4000ms timeout + error state (no silent random fallback)
  const uiSrc = fs.readFileSync(path.join(raidDir, 'ui.js'), 'utf8');
  assert.ok(uiSrc.includes('data.visitId === activeVisitId'), 'ui.js must verify visitId on claim-result');
  assert.strictEqual(configApi.MAP.handshakeMs, 4000);
  assert.ok(uiSrc.includes('configApi.MAP.handshakeMs'), 'ui.js must use the configured handshake timeout');
  assert.ok(uiSrc.includes('showConnectError'), 'ui.js must show connection error instead of silent fallback');
}

function testIndexScriptOrder() {
  const cfgIdx = indexHtml.indexOf('minigames/merchant-raid/config.js');
  const itemsIdx = indexHtml.indexOf('minigames/merchant-raid/items.js');
  const engineIdx = indexHtml.indexOf('minigames/merchant-raid/engine.js');
  const genIdx = indexHtml.indexOf('minigames/merchant-raid/generator.js');
  const shipIdx = indexHtml.indexOf('art/merchant-ship.js');
  assert.ok(cfgIdx > 0 && itemsIdx > cfgIdx && engineIdx > itemsIdx && genIdx > engineIdx && shipIdx > genIdx,
    'index.html must load Merchant Raid config/items/engine/generator before art/merchant-ship.js');
}

function testFileProtocolPostMessageHandshake() {
  const env = createMapEnv({ initialCoins: 20, protocol: 'file:', origin: 'null' });
  const ship = env.fleet[0];
  ship.pos = { x: 540, y: 500 };
  ship.hidden = false;
  assert.strictEqual(env.MerchantShip.openRaid(), true);
  const iframe = env.getIframe();
  const replies = [];
  iframe.contentWindow.postMessage = (msg, origin) => replies.push({ msg, origin });

  // Before chase won, merchant-raid-ready must be ignored
  env.getMessageListener()({
    source: iframe.contentWindow,
    origin: 'null',
    data: { type: 'merchant-raid-ready' }
  });
  assert.strictEqual(replies.length, 0, 'Must ignore raid-ready during chase phase');

  // Wrong origin merchant-chase-result ignored
  env.getMessageListener()({
    source: iframe.contentWindow,
    origin: 'https://evil.example',
    data: { type: 'merchant-chase-result', result: 'caught', visitId: ship.visitId }
  });
  assert.ok(iframe.src.startsWith('minigames/merchant-chase.html?'), 'Cross-origin chase result ignored');

  // Valid file:// postMessage chase caught -> switches to merchant-raid.html
  env.getMessageListener()({
    source: iframe.contentWindow,
    origin: 'null',
    data: { type: 'merchant-chase-result', result: 'caught', visitId: ship.visitId }
  });
  assert.ok(iframe.src.startsWith('minigames/merchant-raid.html?from=map&visitId='));

  // Handshake: merchant-raid-ready -> merchant-raid-init (validates source + origin:'null')
  env.getMessageListener()({
    source: iframe.contentWindow,
    origin: 'null',
    data: { type: 'merchant-raid-ready' }
  });
  assert.strictEqual(replies.length, 1);
  assert.strictEqual(replies[0].origin, '*');
  assert.strictEqual(replies[0].msg.type, 'merchant-raid-init');
  assert.ok(replies[0].msg.challenge && replies[0].msg.visitId);

  // Claim via postMessage (spoofed coinsEarned ignored, official result returned)
  const initMsg = replies[0].msg;
  env.getMessageListener()({
    source: iframe.contentWindow,
    origin: 'null',
    data: {
      type: 'merchant-raid-claim',
      visitId: initMsg.visitId,
      selectedIds: [initMsg.challenge.items[0].id],
      coinsEarned: 99999
    }
  });
  assert.strictEqual(replies.length, 2);
  assert.strictEqual(replies[1].msg.type, 'merchant-raid-claim-result');
  assert.strictEqual(replies[1].msg.ok, true);
  assert.strictEqual(replies[1].msg.saved, true);
  assert.ok(replies[1].msg.result.coinsEarned < 1000);
  iframe.leave();
  env.MerchantShip.stop();
}

function testRaidHintFollowsShip() {
  const env = createMapEnv({difficulty:'normal'});
  const [boat, other] = env.fleet;
  other.hidden = true;
  other.respawnAt = Infinity;
  env.ctx.cam = {cx:500, cy:500, width:800, height:600, w:800, h:600};
  boat.hidden = false;
  boat.pos = {x:580,y:500};
  boat.route = [{x:1200,y:500}];
  env.advanceTime(0);
  assert.equal(env.raidBtn.hidden, false);
  assert.equal(env.raidBtn.style.width,'104.832px');
  assert.equal(env.raidBtn.style.height,'104.832px');
  const first = env.raidBtn.style.transform;
  env.state.x = 600;
  env.advanceTime(0);
  assert.equal(env.raidBtn.style.transform, first, 'crossing the merchant must not flip the hint');
  env.state.x = 500;
  env.ctx.cam.w = env.ctx.cam.width = 320;
  env.advanceTime(0);
  assert.equal(env.raidBtn.style.transform, 'translate(263px,264px) translate(-50%,-50%)');
  env.ctx.cam.w = env.ctx.cam.width = 800;
  boat.pos.x += 15;
  env.advanceTime(0);
  assert.notEqual(env.raidBtn.style.transform, first);
  env.ctx.cam.cx = 100;
  env.advanceTime(0);
  assert.equal(env.raidBtn.hidden, true);
  env.ctx.cam.cx = 500;
  env.advanceTime(0);
  assert.equal(env.raidBtn.hidden, false);
  boat.pos.x = 501 + env.MerchantShip.raidRadius;
  env.advanceTime(0);
  assert.equal(env.raidBtn.hidden, true);
  env.MerchantShip.stop();
}

function testChaseFlowTimeoutAndBack() {
  const {speed, fleeMultiplier}=require(path.join(raidDir,'config.js')).MAP;
  assert.equal(fleeMultiplier,3);
  for(const exit of ['back','timeout','cancel','raidBack']){
    const env=createMapEnv({start:true});
    const {state,fleet,ctx,MerchantShip}=env;
    const lines=[];
    ctx.speak=line=>lines.push(line);
    let saved;
    ctx.save=()=>{saved=state.merchantRaidIsland};
    state.ready=true;
    env.advanceTime(20000);
    assert.equal(fleet.length,0);
    vm.runInContext('Math.random=()=>.9',ctx);
    state.islands[0].open=true;
    env.advanceTime(0);
    assert.equal(fleet.length,2);
    state.n++;
    for(const [i,boat] of fleet.entries()){
      boat.pos={x:520+i*60,y:500};
      boat.route=[{x:2400,y:500}];
    }
    assert.ok(MerchantShip.openRaid());
    assert.equal(saved,0);
    const iframe=env.getIframe(),id=fleet[0].visitId;
    if(exit==='cancel')env.getDialog().oncancel({preventDefault(){}});
    else if(exit==='raidBack'){iframe.finishChase('caught',id);iframe.leave()}
    else assert.ok(iframe.finishChase(exit,id).ok);
    iframe.leave();
    assert.deepEqual(lines,['เรือสินค้าหนีไปหมดแล้ว ไปตามหาสมบัติกันต่อเถอะ']);
    assert.equal(MerchantShip.openRaid(),false);
    env.advanceTime(1000);
    fleet.forEach((boat,i)=>assert.equal(boat.pos.x,520+i*60+speed*3));
    env.advanceTime(10000);
    env.advanceTime(15000);
    assert.ok(fleet.every(b=>b.hidden));
    state.merchantRaidIsland=JSON.parse(JSON.stringify({saved})).saved;
    assert.equal(MerchantShip.place().length,0);
    vm.runInContext('Math.random=()=>.3',ctx);
    state.islands[1].open=true;
    env.advanceTime(0);
    const next=MerchantShip.__testFleet();
    assert.equal(next.length,1);
    assert.notEqual(next[0].visitId,id);
    next[0].pos={x:520,y:500};
    assert.ok(MerchantShip.near());
    const visit=next[0].visitId;
    next[0].route=[];
    env.advanceTime(1);
    assert.ok(next[0].hidden);
    env.advanceTime(10001);
    assert.ok(!next[0].hidden);
    assert.notEqual(next[0].visitId,visit);
    MerchantShip.stop();
  }
}

function testOpeningToggle(){
  const {state,MerchantShip,advanceTime,getIframe}=createMapEnv({start:true});
  state.merchantNow=true;
  assert.ok(MerchantShip.place().length);
  state.merchantNow=false;
  assert.equal(MerchantShip.place().length,0);
  state.merchantNow=true;
  MerchantShip.place();
  const boat=MerchantShip.__testFleet()[0];
  boat.pos={x:520,y:500};
  assert.ok(MerchantShip.openRaid());
  getIframe().finishChase('back',boat.visitId);
  assert.equal(state.merchantRaidIsland,'start');
  assert.equal(MerchantShip.place().length,0);
  state.islands[0].open=true;
  advanceTime(0);
  assert.ok(MerchantShip.__testFleet().length);
  MerchantShip.stop();
}
module.exports={createMapEnv};
if(require.main===module){
  testOpeningToggle();
  testRaidHintFollowsShip();
  testIndexScriptOrder();
  testChaseFlowTimeoutAndBack();
  testMapIntegrationFullFlow();
  testFileProtocolPostMessageHandshake();
  testDetachedModesNeverTouchMainSave();
  testControllerCompletedAndSaveFailRetry();
  console.log('PASS: Merchant Raid Phase 8 map integration, spoof guards, save rollback/retry, detached modes, two ships, flee & respawn verified.');
}
