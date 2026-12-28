// Permanent test suite for Merchant Raid Phase 6 animation, GameSound reuse, mute, reduced-motion, and cleanup.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const raidDir = path.join(rootDir, 'outputs/paper-craft/minigames/merchant-raid');
const htmlPath = path.join(rootDir, 'outputs/paper-craft/minigames/merchant-raid.html');
const configApi = require(path.join(raidDir, 'config.js'));
const itemsApi = require(path.join(raidDir, 'items.js'));
const animApi = require(path.join(raidDir, 'animation.js'));
const controllerApi = require(path.join(raidDir, 'controller.js'));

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

function makeEl() {
  return {
    classList: makeClassList(),
    dataset: {},
    style: { setProperty(k, v) { this[k] = v; } }
  };
}

function makeMockSound() {
  const calls = [];
  return {
    calls,
    muted: false,
    enabled: true,
    coin: () => calls.push('coin'),
    hookSplash: () => calls.push('hookSplash'),
    answer: ok => calls.push('answer:' + ok),
    sail: on => calls.push('sail:' + on)
  };
}

function makeDoc() {
  const listeners = new Map();
  return {
    hidden: false,
    addEventListener(t, fn) {
      if (!listeners.has(t)) listeners.set(t, []);
      listeners.get(t).push(fn);
    },
    removeEventListener(t, fn) {
      if (!listeners.has(t)) return;
      listeners.set(t, listeners.get(t).filter(x => x !== fn));
    },
    listenerCount: t => (listeners.get(t) || []).length,
    emit(t) {
      for (const fn of [...(listeners.get(t) || [])]) fn();
    }
  };
}

async function runTests() {
  // 1) iframe frameElement.raidSound reuse & cross-origin safety
  const sharedSound = makeMockSound();
  const iframeWin = { frameElement: { raidSound: sharedSound } };
  const resolvedFrame = animApi.resolveSound(iframeWin);
  assert.strictEqual(resolvedFrame.source, 'frame');
  assert.strictEqual(resolvedFrame.sound, sharedSound);

  const crossOriginWin = {};
  Object.defineProperty(crossOriginWin, 'frameElement', { get() { throw new Error('SecurityError'); } });
  const resolvedCross = animApi.resolveSound(crossOriginWin);
  assert.strictEqual(resolvedCross.source, 'none');

  // Shared parent GameSound must NOT touch parent wake (uses hookSplash instead)
  const sharedAnim = animApi.createAnimator({
    config: Object.assign({}, configApi.DEFAULT_CONFIG.animation, { sailOutMs: 25 }),
    sound: sharedSound,
    soundSource: 'frame',
    doc: makeDoc(),
    reducedMotion: false,
    elements: { boatSinkEl: makeEl(), boatSailEl: makeEl() }
  });
  let sharedDone = 0;
  sharedAnim.playSailOut(() => { sharedDone++; });
  await new Promise(r => setTimeout(r, 45));
  assert.strictEqual(sharedDone, 1);
  assert.deepStrictEqual(sharedSound.calls, ['hookSplash'], 'Shared frame sound must not call sail(true/false)');
  sharedAnim.destroy();

  // 2) Boat sink ratio, SFX events, classes & rapid trigger accuracy
  const sound = makeMockSound();
  const doc = makeDoc();
  const boatSinkEl = makeEl();
  const boatSailEl = makeEl();
  const deckEl = makeEl();
  const itemEl = makeEl();
  const weightWrapEl = makeEl();

  const fastCfg = Object.assign({}, configApi.DEFAULT_CONFIG.animation, {
    loadMs: 30,
    returnMs: 30,
    bounceMs: 30,
    warnMs: 30,
    sailOutMs: 40
  });

  const anim = animApi.createAnimator({
    config: fastCfg,
    sound,
    doc,
    reducedMotion: false,
    elements: { boatSinkEl, boatSailEl, deckEl, weightWrapEl }
  });

  anim.setBoatSink(0, 10);
  assert.strictEqual(boatSinkEl.style.transform, 'translateY(0.00%)');
  anim.setBoatSink(5, 10);
  assert.strictEqual(boatSinkEl.style.transform, 'translateY(9.00%)');
  anim.setBoatSink(10, 10);
  assert.strictEqual(boatSinkEl.style.transform, 'translateY(18.00%)');

  anim.playLoad(itemEl, false);
  assert.strictEqual(itemEl.classList.contains('isPopping'), true);
  anim.playLoad(itemEl, true);
  anim.playReturn(itemEl);
  anim.playReset(deckEl);
  anim.playOverweight(itemEl, weightWrapEl);
  assert.strictEqual(itemEl.classList.contains('isBouncing'), true);
  assert.strictEqual(weightWrapEl.classList.contains('isWarnPulse'), true);
  assert.deepStrictEqual(sound.calls, ['coin', 'answer:true', 'hookSplash', 'hookSplash', 'answer:false']);

  // 3) Mute & document.hidden respect
  sound.calls.length = 0;
  anim.setMuted(true);
  anim.playLoad(itemEl, false);
  assert.strictEqual(sound.calls.length, 0, 'Muted animator must not play SFX');
  anim.setMuted(false);

  sound.muted = true;
  anim.playOverweight(itemEl, weightWrapEl);
  assert.strictEqual(sound.calls.length, 0, 'sound.muted must block SFX');
  sound.muted = false;

  doc.hidden = true;
  anim.playLoad(itemEl, false);
  assert.strictEqual(sound.calls.length, 0, 'hidden document must block SFX');
  doc.hidden = false;

  // 4) sailOut animation + wake start/stop + double-trigger guard
  sound.calls.length = 0;
  let sailDoneCount = 0;
  assert.strictEqual(anim.playSailOut(() => { sailDoneCount++; }), true);
  assert.strictEqual(anim.isSailing(), true);
  assert.strictEqual(boatSailEl.classList.contains('isSailing'), true);
  assert.strictEqual(anim.playSailOut(() => { sailDoneCount++; }), false, 'Duplicate sailOut blocked');
  assert.deepStrictEqual(sound.calls, ['sail:true']);
  await new Promise(r => setTimeout(r, 70));
  assert.strictEqual(sailDoneCount, 1);
  assert.strictEqual(anim.isSailing(), false);
  assert.deepStrictEqual(sound.calls, ['sail:true', 'sail:false']);

  // 5) visibilitychange hidden flushes active sailOut so returning to tab never sticks in 'sailing'
  sound.calls.length = 0;
  let flushedCount = 0;
  anim.playSailOut(() => { flushedCount++; });
  assert.strictEqual(anim.isSailing(), true);
  doc.hidden = true;
  doc.emit('visibilitychange');
  assert.strictEqual(anim.isSailing(), false);
  assert.strictEqual(boatSailEl.classList.contains('isSailing'), false);
  assert.strictEqual(flushedCount, 1, 'Hidden tab during sailOut must flush completion callback once');
  assert.deepStrictEqual(sound.calls, ['sail:true', 'sail:false']);
  await new Promise(r => setTimeout(r, 60));
  assert.strictEqual(flushedCount, 1, 'Callback must not fire twice');

  // Arrival locks only the play area until the rope is fully lowered.
  const arrivalDoc = makeDoc();
  const arrivalEls = { gameEl: makeEl(), ladderEl: makeEl(), boatSailEl: makeEl() };
  const arrival = animApi.createAnimator({
    config: { ...fastCfg, sailInMs: 20, ladderDropMs: 30 },
    doc: arrivalDoc, reducedMotion: false, elements: arrivalEls
  });
  arrival.playArrival();
  assert.ok(arrivalEls.gameEl.inert && arrivalEls.ladderEl.classList.contains('isStowed'));
  assert.ok(arrivalEls.boatSailEl.classList.contains('isArriving'));
  assert.strictEqual(arrival.playSailOut(), false);
  await new Promise(r => setTimeout(r, 30));
  assert.ok(arrivalEls.gameEl.inert && arrivalEls.ladderEl.classList.contains('isLowering'));
  assert.ok(!arrivalEls.boatSailEl.classList.contains('isArriving'));
  await new Promise(r => setTimeout(r, 45));
  assert.ok(!arrivalEls.gameEl.inert && !arrivalEls.ladderEl.classList.contains('isLowering'));
  arrival.playArrival();
  arrivalDoc.hidden = true;
  arrivalDoc.emit('visibilitychange');
  assert.ok(!arrivalEls.gameEl.inert && !arrivalEls.ladderEl.classList.contains('isStowed'));
  assert.strictEqual(arrival.getPendingTimerCount(), 0);
  arrival.destroy();

  // The wake and boat must wait until the last rung clears the rail.
  const ladderEl = makeEl();
  const staged = animApi.createAnimator({
    config: { ...fastCfg, ladderPullMs: 20 }, sound, doc: makeDoc(), reducedMotion: false,
    elements: { ladderEl, boatSailEl }
  });
  sound.calls.length = 0;
  let departures = 0;
  assert.ok(staged.playSailOut(() => departures++));
  assert.ok(ladderEl.classList.contains('isPulling'));
  assert.ok(!boatSailEl.classList.contains('isSailing'));
  assert.deepStrictEqual(sound.calls, []);
  assert.strictEqual(staged.playSailOut(() => departures++), false);
  await new Promise(r => setTimeout(r, 35));
  assert.ok(ladderEl.classList.contains('isStowed'));
  assert.ok(boatSailEl.classList.contains('isSailing'));
  assert.deepStrictEqual(sound.calls, ['sail:true']);
  await new Promise(r => setTimeout(r, 55));
  assert.strictEqual(departures, 1);
  staged.resetBoatPosition();
  assert.ok(!ladderEl.classList.contains('isStowed'));
  assert.ok(!ladderEl.classList.contains('isPulling'));
  staged.playSailOut(() => departures++);
  staged.destroy();
  assert.strictEqual(staged.getPendingTimerCount(), 0);
  assert.strictEqual(departures, 1);

  // 6) destroy clears all timers & listeners
  doc.hidden = false;
  anim.playLoad(itemEl, false);
  assert.ok(anim.getPendingTimerCount() > 0);
  anim.destroy();
  assert.strictEqual(anim.getPendingTimerCount(), 0);
  assert.strictEqual(doc.listenerCount('visibilitychange'), 0);

  // 7) Reduced motion disables animations & skips sail delay cleanly
  const rmSound = makeMockSound();
  const rmSink = makeEl();
  const rmAnim = animApi.createAnimator({
    config: fastCfg,
    sound: rmSound,
    doc: makeDoc(),
    reducedMotion: true,
    elements: { boatSinkEl: rmSink, boatSailEl: makeEl() }
  });
  assert.strictEqual(rmAnim.isMotionEnabled(), false);
  rmAnim.setBoatSink(10, 10);
  assert.strictEqual(rmSink.style.transform, 'translateY(0%)');
  let rmDone = false;
  rmAnim.playSailOut(() => { rmDone = true; });
  assert.strictEqual(rmDone, true, 'Reduced motion finishes sailOut immediately');
  rmAnim.destroy();

  // 8) Controller sailing phase blocks double-confirm & actions while sailing
  const ctrl = controllerApi.createController({
    mode: 'fixture',
    config: configApi.DEFAULT_CONFIG,
    catalog: itemsApi.DEFAULT_ITEMS
  });
  ctrl.select('fix-1');
  ctrl.select('fix-3');
  ctrl.select('fix-6');
  assert.strictEqual(ctrl.openConfirm().ok, true);
  assert.strictEqual(ctrl.startSail().ok, true);
  assert.strictEqual(ctrl.getState().phase, 'sailing');
  assert.strictEqual(ctrl.startSail().ok, false, 'Double startSail blocked');
  assert.strictEqual(ctrl.select('fix-2').reason, 'not_playing');
  assert.strictEqual(ctrl.reset().reason, 'not_playing');
  const fin = ctrl.finishSail();
  assert.strictEqual(fin.ok, true);
  assert.strictEqual(fin.result.totalValue, 25);
  assert.strictEqual(ctrl.closeResult().ok, true);
  assert.strictEqual(ctrl.getState().phase, 'playing');

  // 9) HTML & merchant-ship.js bridge guard + Back cleanup
  const html = fs.readFileSync(htmlPath, 'utf8');
  assert.ok(html.includes('frameElement.raidSound'), 'HTML must check frameElement.raidSound before loading local sound-effects.js');
  assert.ok(html.includes('destroy?.()'), 'Back button must destroy UI/animator before leaving');

  const shipSrc = fs.readFileSync(path.join(rootDir, 'outputs/paper-craft/art/merchant-ship.js'), 'utf8');
  assert.ok(shipSrc.includes("typeof GameSound!=='undefined')scene.raidSound=GameSound"), 'openRaid must attach GameSound to scene.raidSound');
  assert.ok(shipSrc.includes('scene.raidSound=null'), 'leave must clear scene.raidSound');

  // 10) playFlight spawns reusable <use> ghost and cleans up on destroy
  const flyBody = { children: [], append(n) { n.parentNode = this; this.children.push(n); } };
  const flyDoc = Object.assign(makeDoc(), {
    body: flyBody,
    createElement: tag => Object.assign(makeEl(), {
      tag,
      setAttribute() {},
      append() {},
      remove() { flyBody.children = flyBody.children.filter(x => x !== this); }
    }),
    createElementNS: (_, tag) => Object.assign(makeEl(), { tag, innerHTML: '', setAttribute() {} })
  });
  const flyAnim = animApi.createAnimator({
    config: fastCfg,
    sound: makeMockSound(),
    doc: flyDoc,
    cargoApi: { useMarkup: k => '<use href="#cargo-item-' + k + '"/>' },
    reducedMotion: false,
    elements: { boatSinkEl: makeEl(), boatSailEl: makeEl() }
  });
  const rectA = { left: 10, top: 10, width: 40, height: 40 };
  const rectB = { left: 200, top: 300, width: 40, height: 40 };
  const toEl = Object.assign(makeEl(), { getBoundingClientRect: () => rectB });
  const started = flyAnim.playFlight({ getBoundingClientRect: () => rectA }, toEl, 'diamond', 80);
  assert.strictEqual(started, true);
  assert.strictEqual(flyAnim.getActiveFlightCount(), 1);
  assert.strictEqual(toEl.classList.contains('isFlyingIn'), true, 'Destination contents hidden while flying');
  flyAnim.destroy();
  assert.strictEqual(flyAnim.getActiveFlightCount(), 0);
  assert.strictEqual(toEl.classList.contains('isFlyingIn'), false, 'isFlyingIn cleared on destroy');
  assert.strictEqual(flyBody.children.length, 0);

  // Verify controller distinguishes tap vs drag via metadata
  ctrl.reset();
  ctrl.select('fix-1', { via: 'drag' });
  assert.strictEqual(ctrl.getSnapshot().lastEvent.via, 'drag');
  ctrl.remove('fix-1', { via: 'tap' });
  assert.strictEqual(ctrl.getSnapshot().lastEvent.via, 'tap');

  console.log('PASS: Merchant Raid Phase 6 animation, GameSound reuse, mute, reduced-motion, and cleanup verified.');
}

runTests().catch(err => {
  console.error(err);
  process.exit(1);
});
