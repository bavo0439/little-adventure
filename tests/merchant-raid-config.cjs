// Permanent test suite for Merchant Raid Phase 1 config, item catalog, and entry/Back paths.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');
const raidDir = path.join(rootDir, 'outputs', 'paper-craft', 'minigames', 'merchant-raid');
const htmlPath = path.join(rootDir, 'outputs', 'paper-craft', 'minigames', 'merchant-raid.html');

const configApi = require(path.join(raidDir, 'config.js'));
const itemsApi = require(path.join(raidDir, 'items.js'));

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function testDefaultConfigAndCatalog() {
  const cfgCheck = configApi.validateConfig(configApi.DEFAULT_CONFIG);
  assert.strictEqual(cfgCheck.ok, true, 'Default config should be valid: ' + cfgCheck.errors.join('; '));
  assert.strictEqual(cfgCheck.errors.length, 0);

  const catCheck = itemsApi.validateCatalog(itemsApi.DEFAULT_ITEMS, configApi.DEFAULT_CONFIG);
  assert.strictEqual(catCheck.ok, true, 'Default catalog should be valid: ' + catCheck.errors.join('; '));
  assert.strictEqual(itemsApi.DEFAULT_ITEMS.length, 10, 'Catalog must contain 10 cargo types');

  const expectedIds = ['diamond', 'ring', 'coins', 'silk', 'vase', 'trophy', 'spice', 'crown', 'barrel', 'chest'];
  assert.deepStrictEqual(itemsApi.DEFAULT_ITEMS.map(x => x.id), expectedIds);

  // Verify difficulty numbers match docs/merchant-raid.md
  const { easy, normal, hard } = configApi.DEFAULT_CONFIG.difficulties;
  assert.strictEqual(easy.itemCount, 4);
  assert.deepStrictEqual(easy.capacity, [5, 8]);
  assert.deepStrictEqual(easy.weight, [1, 4]);
  assert.deepStrictEqual(easy.value, [1, 5]);
  assert.strictEqual(easy.showRemaining, true);
  assert.strictEqual(easy.columns, 2);

  assert.strictEqual(normal.itemCount, 6);
  assert.deepStrictEqual(normal.capacity, [9, 15]);
  assert.deepStrictEqual(normal.weight, [1, 8]);
  assert.deepStrictEqual(normal.value, [2, 15]);
  assert.strictEqual(normal.showRemaining, true);
  assert.strictEqual(normal.columns, 3);

  assert.strictEqual(hard.itemCount, 8);
  assert.deepStrictEqual(hard.capacity, [16, 30]);
  assert.deepStrictEqual(hard.weight, [2, 15]);
  assert.deepStrictEqual(hard.value, [5, 30]);
  assert.strictEqual(hard.showRemaining, false);
  assert.strictEqual(hard.columns, 4);

  // Verify every difficulty has enough eligible items with valid overlapping ranges
  for (const key of ['easy', 'normal', 'hard']) {
    const eligible = catCheck.eligibleByDifficulty[key];
    const diff = configApi.DEFAULT_CONFIG.difficulties[key];
    assert.ok(eligible.length >= diff.itemCount, key + ' must have enough eligible items');
    for (const item of eligible) {
      assert.ok(item.effectiveWeight[0] <= item.effectiveWeight[1]);
      assert.ok(item.effectiveValue[0] <= item.effectiveValue[1]);
    }
  }
}

function testReferenceFixtureFitsCatalog() {
  const fixture = configApi.REFERENCE_FIXTURE;
  assert.strictEqual(fixture.capacity, 10);
  assert.strictEqual(fixture.optimalValue, 25);
  assert.strictEqual(fixture.items.length, 6);

  const byId = new Map(itemsApi.DEFAULT_ITEMS.map(x => [x.id, x]));
  for (const item of fixture.items) {
    const def = byId.get(item.type);
    assert.ok(def, 'Fixture type must exist in catalog: ' + item.type);
    assert.ok(
      item.weight >= def.weight[0] && item.weight <= def.weight[1],
      item.type + ' fixture weight out of range'
    );
    assert.ok(
      item.value >= def.value[0] && item.value <= def.value[1],
      item.type + ' fixture value out of range'
    );
  }
}

function testInvalidConfigReportsErrors() {
  // itemCount > 8 ceiling
  const badCeiling = clone(configApi.DEFAULT_CONFIG);
  badCeiling.difficulties.hard.itemCount = 9;
  const r1 = configApi.validateConfig(badCeiling);
  assert.strictEqual(r1.ok, false);
  assert.ok(r1.errors.some(e => e.includes('difficulties.hard.itemCount')));

  // Inverted range min > max
  const badRange = clone(configApi.DEFAULT_CONFIG);
  badRange.difficulties.easy.capacity = [10, 5];
  badRange.difficulties.normal.weight = [8, 2];
  const r2 = configApi.validateConfig(badRange);
  assert.strictEqual(r2.ok, false);
  assert.ok(r2.errors.some(e => e.includes('difficulties.easy.capacity')));
  assert.ok(r2.errors.some(e => e.includes('difficulties.normal.weight')));

  // Bad reward tier ordering & missing 0 fallback
  const badReward = clone(configApi.DEFAULT_CONFIG);
  badReward.reward.tiers = [
    { minRatio: 0.6, stars: 2, bonusCoins: 1, label: 'A' },
    { minRatio: 0.9, stars: 3, bonusCoins: 2, label: 'B' }
  ];
  const r3 = configApi.validateConfig(badReward);
  assert.strictEqual(r3.ok, false);
  assert.ok(r3.errors.some(e => e.includes('reward.tiers[1].minRatio')));
  assert.ok(r3.errors.some(e => e.includes('fallback')));

  assert.throws(() => configApi.assertValidConfig(badCeiling), /Invalid Merchant Raid config/);
  assert.throws(() => configApi.getDifficultyConfig('impossible'), /Unknown Merchant Raid difficulty/);
}

function testInvalidCatalogReportsErrors() {
  // Duplicate ID
  const dup = clone(itemsApi.DEFAULT_ITEMS);
  dup[1].id = dup[0].id;
  const r1 = itemsApi.validateCatalog(dup, configApi.DEFAULT_CONFIG);
  assert.strictEqual(r1.ok, false);
  assert.ok(r1.errors.some(e => e.includes('duplicate id')));

  // Invalid weight/value/spawnWeight
  const badItem = clone(itemsApi.DEFAULT_ITEMS);
  badItem[0].weight = [5, 2];
  badItem[0].value = [0, 3];
  badItem[0].spawnWeight = -1;
  const r2 = itemsApi.validateCatalog(badItem, configApi.DEFAULT_CONFIG);
  assert.strictEqual(r2.ok, false);
  assert.ok(r2.errors.some(e => e.includes('catalog[0].weight')));
  assert.ok(r2.errors.some(e => e.includes('catalog[0].value')));
  assert.ok(r2.errors.some(e => e.includes('catalog[0].spawnWeight')));

  // Disjoint item is skipped; too few remaining items fails difficulty check
  const sparse = clone(itemsApi.DEFAULT_ITEMS);
  for (let i = 3; i < sparse.length; i++) sparse[i].enabled = false;
  sparse[2].weight = [100, 120]; // disjoint from all difficulties
  const r3 = itemsApi.validateCatalog(sparse, configApi.DEFAULT_CONFIG);
  assert.strictEqual(r3.ok, false);
  assert.strictEqual(r3.eligibleByDifficulty.easy.length, 2);
  assert.ok(r3.errors.some(e => e.includes('difficulties.easy')));

  assert.throws(() => itemsApi.assertValidCatalog(dup, configApi.DEFAULT_CONFIG), /Invalid Merchant Raid catalog/);
}

function testBrowserGlobalsAndEntryBackPaths() {
  const html = fs.readFileSync(htmlPath, 'utf8');
  assert.ok(html.includes('<script src="merchant-raid/config.js"></script>'), 'config.js must be linked');
  assert.ok(html.includes('<script src="merchant-raid/items.js"></script>'), 'items.js must be linked');
  assert.match(html, /<main\b[^>]*\bid="raidMain"/, 'Merchant Raid UI needs its mount point');
  assert.ok(html.includes('<script src="merchant-raid/ui.js"></script>'), 'ui.js must be linked');

  // Execute scripts in a browser-like VM without Node module/require to verify no DOM dependency.
  const cfgSrc = fs.readFileSync(path.join(raidDir, 'config.js'), 'utf8');
  const itemsSrc = fs.readFileSync(path.join(raidDir, 'items.js'), 'utf8');
  const browserCtx = { globalThis: null };
  browserCtx.globalThis = browserCtx;
  vm.createContext(browserCtx);
  vm.runInContext(cfgSrc, browserCtx);
  vm.runInContext(itemsSrc, browserCtx);
  assert.ok(browserCtx.MerchantRaidConfig, 'Browser global MerchantRaidConfig missing');
  assert.ok(browserCtx.MerchantRaidItems, 'Browser global MerchantRaidItems missing');
  assert.strictEqual(
    browserCtx.MerchantRaidItems.validateCatalog(
      browserCtx.MerchantRaidItems.DEFAULT_ITEMS,
      browserCtx.MerchantRaidConfig.DEFAULT_CONFIG
    ).ok,
    true
  );

  // Extract Back-button inline script (last inline script) and test both Back paths (?from=map & Advanced)
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scriptMatches.length >= 1, 'Expected inline entry script');
  const inlineScript = scriptMatches[scriptMatches.length - 1][1];

  function runBackTest(search, opts = {}) {
    const attrs = new Map([['aria-label', 'กลับ Mini Games']]);
    const backBtn = {
      textContent: '',
      onclick: null,
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: k => attrs.get(k) || ''
    };
    let replacedUrl = null;
    let leftViaFrame = false;
    let postedMessage = null;
    let hushed = false;
    const win = {};
    const ctx = {
      URLSearchParams,
      hush: () => { hushed = true; },
      document: { getElementById: id => (id === 'backToMiniGames' ? backBtn : null) },
      location: { search, protocol: opts.protocol || 'http:', origin: opts.origin || 'http://127.0.0.1:8080', replace: u => { replacedUrl = u; } },
      window: win
    };
    win.frameElement = opts.withLeave ? { leave: () => { leftViaFrame = true; } } : null;
    win.parent = opts.withParent ? { postMessage: (msg, origin) => { postedMessage = { msg, origin }; } } : win;
    vm.createContext(ctx);
    vm.runInContext(inlineScript, ctx);
    backBtn.onclick();
    return { textContent: backBtn.textContent, ariaLabel: backBtn.getAttribute('aria-label'), replacedUrl, leftViaFrame, postedMessage, hushed };
  }

  const fromMapLeave = runBackTest('?from=map', { withLeave: true });
  assert.strictEqual(fromMapLeave.textContent, '');
  assert.strictEqual(fromMapLeave.ariaLabel, 'กลับแผนที่');
  assert.strictEqual(fromMapLeave.leftViaFrame, true);
  assert.strictEqual(fromMapLeave.hushed, true);
  assert.strictEqual(fromMapLeave.replacedUrl, null);

  const fromMapPostMsg = runBackTest('?from=map', { withParent: true, protocol: 'file:', origin: 'null' });
  assert.strictEqual(fromMapPostMsg.textContent, '');
  assert.strictEqual(fromMapPostMsg.ariaLabel, 'กลับแผนที่');
  // Normalize the VM's message prototype as browser postMessage does.
  assert.deepStrictEqual(structuredClone(fromMapPostMsg.postedMessage), { msg: { type: 'merchant-raid-close' }, origin: '*' });

  const fromAdvanced = runBackTest('?advanced=1&miniGames=1');
  assert.strictEqual(fromAdvanced.textContent, '');
  assert.strictEqual(fromAdvanced.ariaLabel, 'กลับ Mini Games');
  assert.strictEqual(fromAdvanced.replacedUrl, '../index.html?advanced=1&miniGames=1');
  const viaMapMenu = '?advanced=1&miniGames=1&from=map&difficulty=normal';
  const menuBack = runBackTest(viaMapMenu);
  assert.strictEqual(menuBack.textContent, '');
  assert.strictEqual(menuBack.ariaLabel, 'กลับ Mini Games');
  assert.strictEqual(menuBack.replacedUrl, '../index.html' + viaMapMenu);
}

testDefaultConfigAndCatalog();
testReferenceFixtureFitsCatalog();
testInvalidConfigReportsErrors();
testInvalidCatalogReportsErrors();
testBrowserGlobalsAndEntryBackPaths();
console.log('PASS: Merchant Raid Phase 1 config, items catalog, browser globals, and Back paths verified.');
