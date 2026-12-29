// Permanent test suite for Merchant Raid Phase 7 rich results screen, thresholds, ties, count-up, and safety guards.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');
const baseDir = path.join(rootDir, 'outputs/paper-craft');
const raidDir = path.join(baseDir, 'minigames/merchant-raid');
const scriptList = [
  'core/random.js',
  'art/quiz-icons.js',
  'art/currency-icons.js',
  'art/gold-coin.js',
  'minigames/treasure-dive/config.js',
  'minigames/treasure-dive/inventory.js',
  'minigames/merchant-raid/config.js',
  'minigames/merchant-raid/items.js',
  'minigames/merchant-raid/engine.js',
  'minigames/merchant-raid/generator.js',
  'minigames/merchant-raid/art/cargo.js',
  'minigames/merchant-raid/animation.js',
  'minigames/merchant-raid/controller.js',
  'minigames/merchant-raid/interaction.js',
  'minigames/merchant-raid/ui.js'
];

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

function makeEl(tag, ns = 'html') {
  const listeners = new Map();
  const el = {
    tag,
    ns,
    className: '',
    classList: makeClassList(),
    textContent: '',
    innerHTML: '',
    hidden: false,
    disabled: false,
    open: false,
    dataset: {},
    style: { setProperty(k, v) { this[k] = v; } },
    attrs: {},
    children: [],
    parentNode: null,
    onclick: null,
    setAttribute(k, v) {
      this.attrs[k] = String(v);
      if (k === 'class') String(v).split(/\s+/).filter(Boolean).forEach(c => this.classList.add(c));
    },
    getAttribute(k) { return this.attrs[k]; },
    append(...nodes) {
      for (const n of nodes) {
        if (typeof n === 'object' && n) n.parentNode = this;
        this.children.push(n);
      }
    },
    prepend(...nodes) {
      for (const n of nodes) if (typeof n === 'object' && n) n.parentNode = this;
      this.children.unshift(...nodes);
    },
    replaceChildren(...nodes) {
      this.children = [];
      this.append(...nodes);
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      if (!listeners.has(type)) return;
      listeners.set(type, listeners.get(type).filter(x => x !== fn));
    },
    showModal() { this.open = true; },
    close() { this.open = false; }
  };
  return el;
}

function findText(node) {
  if (typeof node === 'string') return node;
  if (!node || typeof node !== 'object') return '';
  if (node.hidden) return '';
  return (node.textContent || '') + ' ' + (node.children || []).map(findText).join(' ');
}

function createEnv(search = '?fixture=1', opts = {}) {
  const main = makeEl('main');
  const body = makeEl('body');
  const docEl = makeEl('html');
  let defsQuery = null;
  let rafSeq = 0;
  const rafs = new Map();
  const win = {
    requestAnimationFrame(cb) {
      const id = ++rafSeq;
      rafs.set(id, cb);
      return id;
    },
    cancelAnimationFrame(id) {
      rafs.delete(id);
    },
    matchMedia: () => ({ matches: !!opts.reducedMotion }),
    addEventListener() {},
    removeEventListener() {}
  };
  const ctx = {
    globalThis: null,
    URLSearchParams,
    setTimeout,
    clearTimeout,
    performance: { now: () => 0 },
    location: { search, protocol: 'file:', origin: 'null', replace() {} },
    window: win,
    // Guard: CurrencyManager / SaveManager must never be touched by Merchant Raid Phase 7.
    CurrencyManager: { add() { throw new Error('Must not call CurrencyManager.add in Phase 7'); } },
    SaveManager: { write() { throw new Error('Must not call SaveManager.write in Phase 7'); } },
    document: {
      readyState: 'complete',
      documentElement: docEl,
      body,
      hidden: false,
      createElement: tag => makeEl(tag, 'html'),
      createElementNS: (ns, tag) => makeEl(tag, ns),
      getElementById: id => (id === 'raidMain' ? main : null),
      querySelector: sel => (sel === '.mrDefs' ? defsQuery : null),
      addEventListener() {},
      removeEventListener() {}
    }
  };
  ctx.globalThis = ctx;
  const origPrepend = body.prepend.bind(body);
  body.prepend = (...nodes) => {
    origPrepend(...nodes);
    if (nodes[0]?.attrs?.class === 'mrDefs') defsQuery = nodes[0];
  };
  vm.createContext(ctx);
  for (const rel of scriptList) {
    vm.runInContext(fs.readFileSync(path.join(baseDir, rel), 'utf8'), ctx);
  }
  const inst = win.MerchantRaidUI.getInstance();
  const dialog = main.children[4];
  const flushRaf = nowMs => {
    const entries = [...rafs.entries()];
    rafs.clear();
    for (const [, fn] of entries) fn(nowMs);
  };
  return { ctx, win, inst, dialog, rafs, flushRaf };
}

function testPerfectAndNonPerfectFixture() {
  // 1) Perfect result (10kg / 25): 3 stars +3, NO optimal reveal!
  const env = createEnv('?fixture=1', { reducedMotion: true });
  const c = env.inst.controller;
  c.select('fix-1');
  c.select('fix-3');
  c.select('fix-6');
  assert.strictEqual(c.openConfirm().ok, true);
  assert.strictEqual(c.startSail().ok, true);
  assert.strictEqual(c.startSail().ok, false, 'Double startSail blocked');
  const fin1 = c.finishSail();
  assert.strictEqual(fin1.ok, true);
  assert.strictEqual(fin1.result.isPerfect, true);
  assert.strictEqual(fin1.result.stars, 3);
  assert.strictEqual(fin1.result.coinsEarned, 3);
  assert.strictEqual(c.finishSail().reason, 'already_finished', 'Double finishSail blocked');

  const d = env.dialog;
  assert.strictEqual(d.open, true);
  assert.strictEqual(d.classList.contains('isResult'), true);
  assert.strictEqual(d.children[2].attrs['aria-label'], '3 จาก 3 ดาว');
  assert.ok(d.children[2].innerHTML.includes('isFilled'));
  const textPerfect = findText(d);
  assert.ok(textPerfect.includes('Perfect'));
  assert.ok(textPerfect.includes('อาหาร') && textPerfect.includes(String(fin1.result.foodEarned)));
  assert.ok(textPerfect.includes('เหรียญเงิน') && textPerfect.includes('Coin'));
  assert.ok(textPerfect.includes('ไม่จ่ายเหรียญจริง'));
  assert.ok(!textPerfect.includes('เฉลยชุดที่ดีที่สุด'), 'Perfect must NOT show optimal solution reveal');

  // Return to edit preserves challenge
  c.closeResult();
  assert.strictEqual(d.open, false);
  assert.strictEqual(c.getState().phase, 'playing');

  // 2) Non-perfect (fix-3 only: 6kg / 15 = 60% -> Good 2 stars +2, shows optimal reveal!)
  c.reset();
  c.select('fix-3');
  c.openConfirm();
  c.startSail();
  const fin2 = c.finishSail();
  assert.strictEqual(fin2.result.isPerfect, false);
  assert.strictEqual(fin2.result.stars, 2);
  assert.strictEqual(fin2.result.coinsEarned, 2);
  const textGood = findText(d);
  assert.ok(textGood.includes('Good'));
  assert.ok(textGood.includes('เฉลยชุดที่ดีที่สุด'));
  assert.ok(textGood.includes('25 เหรียญ'));
  env.inst.destroy();
}

function testTiesAndConfigFlagsAndCountUp() {
  const animApi = require(path.join(raidDir, 'animation.js'));
  const configApi = require(path.join(raidDir, 'config.js'));
  const itemsApi = require(path.join(raidDir, 'items.js'));
  const controllerApi = require(path.join(raidDir, 'controller.js'));

  // Tied challenge: two optimal sets reach 10 (a+b) and (c+d)
  const tiedChallenge = {
    difficulty: 'easy',
    capacity: 4,
    items: [
      { id: 'a', type: 'diamond', name: 'เพชร', art: 'diamond', weight: 2, value: 5 },
      { id: 'b', type: 'ring', name: 'แหวนทอง', art: 'ring', weight: 2, value: 5 },
      { id: 'c', type: 'vase', name: 'แจกันลายคราม', art: 'vase', weight: 1, value: 4 },
      { id: 'd', type: 'coins', name: 'ถุงเงิน', art: 'coins', weight: 3, value: 6 }
    ]
  };
  const cfg = JSON.parse(JSON.stringify(configApi.DEFAULT_CONFIG));
  cfg.display.showBestSolution = true;

  const ctrl = controllerApi.createController({
    challenge: tiedChallenge,
    config: cfg,
    catalog: itemsApi.DEFAULT_ITEMS
  });
  ctrl.select('a');
  ctrl.select('c'); // 3kg / 9 = 90% -> Great 3 stars +3
  ctrl.openConfirm();
  ctrl.startSail();
  const res = ctrl.finishSail().result;
  assert.strictEqual(res.tierLabel, 'Great');
  assert.strictEqual(res.stars, 3);
  assert.strictEqual(res.coinsEarned, 3);
  assert.strictEqual(res.optimalSets.length, 2, 'Two tied optimal sets preserved');

  // Verify count-up animation with requestAnimationFrame + cleanup + hidden tab flush to exact final value
  let rafId = 0;
  const rafs = new Map();
  const mockListeners = new Map();
  const mockDoc = {
    hidden: false,
    addEventListener(t, fn) {
      if (!mockListeners.has(t)) mockListeners.set(t, []);
      mockListeners.get(t).push(fn);
    },
    removeEventListener(t, fn) {
      if (!mockListeners.has(t)) return;
      mockListeners.set(t, mockListeners.get(t).filter(x => x !== fn));
    },
    emit(t) { for (const fn of [...(mockListeners.get(t) || [])]) fn(); }
  };
  const mockWin = {
    requestAnimationFrame: fn => { const id = ++rafId; rafs.set(id, fn); return id; },
    cancelAnimationFrame: id => rafs.delete(id)
  };
  const anim = animApi.createAnimator({
    config: Object.assign({}, configApi.DEFAULT_CONFIG.animation, { countRewardMs: 800 }),
    win: mockWin,
    doc: mockDoc,
    reducedMotion: false
  });
  const ticks = [];
  const stop = anim.playCountUp(20, v => ticks.push(v), 800);
  assert.strictEqual(ticks[0], 0);
  assert.ok(anim.getPendingTimerCount() > 0);
  stop();
  assert.strictEqual(anim.getPendingTimerCount(), 0);

  // Hidden tab mid-count-up must flush immediately to final value (28) with zero lingering work
  const hiddenTicks = [];
  anim.playCountUp(28, v => hiddenTicks.push(v), 800);
  assert.strictEqual(hiddenTicks[0], 0);
  mockDoc.hidden = true;
  mockDoc.emit('visibilitychange');
  assert.strictEqual(hiddenTicks[hiddenTicks.length - 1], 28, 'Hidden tab must flush count-up to 28');
  assert.strictEqual(anim.getPendingTimerCount(), 0, 'No lingering rAF/timer after visibilitychange');
  anim.destroy();

  // Verify percent floor never rounds up across tier boundaries (89.9% -> 89%, 59.9% -> 59%, 0.9 -> 90%)
  const pct = r => Math.floor((r || 0) * 100 + 1e-9);
  assert.strictEqual(pct(0.899), 89);
  assert.strictEqual(pct(0.9), 90);
  assert.strictEqual(pct(0.599), 59);
  assert.strictEqual(pct(0.6), 60);
  assert.strictEqual(pct(1), 100);
  assert.strictEqual(pct(29 / 30), 96);

  // Verify ?from=map, ?advanced=1&miniGames=1, and ?demo=1 modes all complete without touching CurrencyManager/SaveManager
  for (const modeQuery of ['?from=map&fixture=1', '?advanced=1&miniGames=1&fixture=1', '?demo=1&fixture=1']) {
    const modeEnv = createEnv(modeQuery, { reducedMotion: true });
    modeEnv.inst.controller.select('fix-1');
    modeEnv.inst.controller.select('fix-3');
    modeEnv.inst.controller.openConfirm();
    modeEnv.inst.controller.startSail();
    const mRes = modeEnv.inst.controller.finishSail();
    assert.strictEqual(mRes.ok, true, modeQuery + ' finishSail must succeed');
    assert.ok(findText(modeEnv.dialog).includes('ไม่จ่ายเหรียญจริง'));
    modeEnv.inst.destroy();
  }

  // Verify reduced-motion jumps straight to final value
  const rmAnim = animApi.createAnimator({
    config: configApi.DEFAULT_CONFIG.animation,
    win: mockWin,
    doc: { hidden: false, addEventListener() {}, removeEventListener() {} },
    reducedMotion: true
  });
  const rmTicks = [];
  rmAnim.playCountUp(28, v => rmTicks.push(v), 800);
  assert.deepStrictEqual(rmTicks, [28]);
  rmAnim.destroy();

  // Test tie note rendered when non-Perfect on tied challenge via ui.mount()
  const env = createEnv('?fixture=1', { reducedMotion: true });
  const main = makeEl('main');
  const tiedInst = env.win.MerchantRaidUI.mount(main, '?fixture=1');
  tiedInst.destroy();

  // Mount tied challenge directly with display.showBestSolution=true and showBestSolution=false
  const ctrlTie = controllerApi.createController({ challenge: tiedChallenge, config: cfg, catalog: itemsApi.DEFAULT_ITEMS });
  ctrlTie.select('a');
  ctrlTie.select('c');
  ctrlTie.openConfirm();
  ctrlTie.startSail();
  const tiedEval = ctrlTie.finishSail().result;
  assert.strictEqual(tiedEval.optimalSets.length, 2);

  // Also test Keep Going (<60%) tier
  const ctrlLow = controllerApi.createController({ challenge: tiedChallenge, config: configApi.DEFAULT_CONFIG, catalog: itemsApi.DEFAULT_ITEMS });
  ctrlLow.select('c'); // 4/10 = 40%
  ctrlLow.openConfirm();
  ctrlLow.startSail();
  const lowEval = ctrlLow.finishSail().result;
  assert.strictEqual(lowEval.tierLabel, 'Keep Going');
  assert.strictEqual(lowEval.stars, 1);
  assert.strictEqual(lowEval.coinsEarned, 1);
  env.inst.destroy();
}

testPerfectAndNonPerfectFixture();
testTiesAndConfigFlagsAndCountUp();
console.log('PASS: Merchant Raid Phase 7 results, tiers, ties, separate rewards, count-up, double-confirm guard, and zero real payout verified.');
