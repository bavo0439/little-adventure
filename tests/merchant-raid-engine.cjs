// Permanent test suite for Merchant Raid Phase 4 pure engine & challenge generator.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');
const raidDir = path.join(rootDir, 'outputs', 'paper-craft', 'minigames', 'merchant-raid');
const randomPath = path.join(rootDir, 'outputs', 'paper-craft', 'core', 'random.js');

const configApi = require(path.join(raidDir, 'config.js'));
const itemsApi = require(path.join(raidDir, 'items.js'));
const engineApi = require(path.join(raidDir, 'engine.js'));
const generatorApi = require(path.join(raidDir, 'generator.js'));

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

// Independent deterministic LCG matching GameRandom.integer(limit) without touching global state.
function makeRng(seed) {
  let s = Number(seed) >>> 0;
  return {
    next() {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    },
    integer(limit) {
      return Math.floor(this.next() * limit);
    }
  };
}

// Independent brute-force solver for cross-checking engine results.
function independentSolve(items, capacity) {
  let best = 0;
  const sets = [];
  for (let m = 0; m < (1 << items.length); m++) {
    let w = 0, v = 0;
    const ids = [];
    for (let i = 0; i < items.length; i++) {
      if (m & (1 << i)) {
        w += items[i].weight;
        v += items[i].value;
        ids.push(items[i].id);
      }
    }
    if (w > capacity) continue;
    if (v > best) {
      best = v;
      sets.length = 0;
      sets.push(ids);
    } else if (v === best) {
      sets.push(ids);
    }
  }
  return { best, sets };
}

function testReferenceFixtureAndSelectionRules() {
  const fixture = {
    difficulty: 'normal',
    capacity: 10,
    items: [
      { id: 'f1', type: 'diamond', name: 'เพชร', art: 'diamond', weight: 2, value: 6 },
      { id: 'f2', type: 'trophy', name: 'ถ้วยทอง', art: 'trophy', weight: 4, value: 9 },
      { id: 'f3', type: 'crown', name: 'มงกุฎทอง', art: 'crown', weight: 6, value: 15 },
      { id: 'f4', type: 'chest', name: 'หีบสมบัติ', art: 'chest', weight: 5, value: 10 },
      { id: 'f5', type: 'vase', name: 'แจกันลายคราม', art: 'vase', weight: 3, value: 7 },
      { id: 'f6', type: 'coins', name: 'ถุงเงิน', art: 'coins', weight: 2, value: 4 }
    ]
  };

  let state = engineApi.createState(fixture, configApi.DEFAULT_CONFIG);
  assert.strictEqual(state.solution.optimalValue, 25);
  assert.strictEqual(state.solution.optimalSets.length, 1);
  assert.deepStrictEqual([...state.solution.optimalIds], ['f1', 'f3', 'f6']);

  // Cannot confirm empty selection
  assert.strictEqual(engineApi.canConfirm(state, configApi.DEFAULT_CONFIG).ok, false);
  assert.strictEqual(engineApi.confirm(state, configApi.DEFAULT_CONFIG).reason, 'empty');

  // Unknown item rejected without changing state
  const badId = engineApi.selectItem(state, 'nope', configApi.DEFAULT_CONFIG);
  assert.strictEqual(badId.ok, false);
  assert.strictEqual(badId.reason, 'unknown_item');
  assert.deepStrictEqual([...badId.state.selectedIds], []);

  // Select diamond (2,6) & crown (6,15) -> 8 kg, 21 coins
  const s1 = engineApi.selectItem(state, 'f1', configApi.DEFAULT_CONFIG);
  assert.strictEqual(s1.ok, true);
  state = s1.state;
  const dup = engineApi.selectItem(state, 'f1', configApi.DEFAULT_CONFIG);
  assert.strictEqual(dup.ok, false);
  assert.strictEqual(dup.reason, 'already_selected');
  assert.strictEqual(dup.totals.totalWeight, 2);
  assert.strictEqual(dup.totals.totalValue, 6);

  const s2 = engineApi.selectItem(state, 'f3', configApi.DEFAULT_CONFIG);
  assert.strictEqual(s2.ok, true);
  state = s2.state;
  assert.strictEqual(s2.totals.totalWeight, 8);
  assert.strictEqual(s2.totals.totalValue, 21);
  assert.strictEqual(s2.remainingWeight, 2);

  // Overweight chest (5 kg) rejected, totals remain 8 kg / 21 coins!
  const over = engineApi.selectItem(state, 'f4', configApi.DEFAULT_CONFIG);
  assert.strictEqual(over.ok, false);
  assert.strictEqual(over.reason, 'overweight');
  assert.strictEqual(over.overWeight, 3);
  assert.strictEqual(over.remainingWeight, 2);
  assert.strictEqual(over.totals.totalWeight, 8);
  assert.strictEqual(over.totals.totalValue, 21);
  assert.deepStrictEqual([...over.state.selectedIds], ['f1', 'f3']);

  // Select coins (2,4) -> exact full 10 kg, 25 coins (Perfect!)
  const s3 = engineApi.selectItem(state, 'f6', configApi.DEFAULT_CONFIG);
  assert.strictEqual(s3.ok, true);
  assert.strictEqual(s3.totals.isFull, true);
  assert.strictEqual(s3.totals.totalWeight, 10);
  assert.strictEqual(s3.totals.totalValue, 25);

  // Reset clears selection without changing items/capacity/cached solution
  const reset = engineApi.resetSelection(s3.state, configApi.DEFAULT_CONFIG);
  assert.strictEqual(reset.ok, true);
  assert.deepStrictEqual([...reset.state.selectedIds], []);
  assert.strictEqual(reset.state.capacity, 10);
  assert.strictEqual(reset.state.solution, state.solution);
  assert.strictEqual(reset.totals.totalWeight, 0);

  // Remove/undo works
  const removed = engineApi.removeItem(s3.state, 'f6', configApi.DEFAULT_CONFIG);
  assert.strictEqual(removed.ok, true);
  assert.strictEqual(removed.totals.totalWeight, 8);

  // Confirm Perfect & block double-confirm
  const done = engineApi.confirm(s3.state, configApi.DEFAULT_CONFIG);
  assert.strictEqual(done.ok, true);
  assert.strictEqual(done.result.isPerfect, true);
  assert.strictEqual(done.result.stars, 3);
  assert.strictEqual(done.result.bonusCoins, 3);
  assert.strictEqual(done.result.coinsEarned, 28);
  assert.strictEqual(engineApi.confirm(done.state, configApi.DEFAULT_CONFIG).ok, false);
  assert.strictEqual(engineApi.selectItem(done.state, 'f2', configApi.DEFAULT_CONFIG).reason, 'not_playing');
}

function testTiedOptimalSetsAndRewardTiers() {
  // Two distinct sets both reach optimal value 10 at capacity 4 kg: (a+b) and (c+d)
  const tied = {
    difficulty: 'easy',
    capacity: 4,
    items: [
      { id: 'a', type: 'diamond', name: 'เพชร', art: 'diamond', weight: 2, value: 5 },
      { id: 'b', type: 'ring', name: 'แหวนทอง', art: 'ring', weight: 2, value: 5 },
      { id: 'c', type: 'vase', name: 'แจกันลายคราม', art: 'vase', weight: 1, value: 4 },
      { id: 'd', type: 'coins', name: 'ถุงเงิน', art: 'coins', weight: 3, value: 6 },
      { id: 'e', type: 'spice', name: 'กระสอบเครื่องเทศ', art: 'spice', weight: 2, value: 1 }
    ]
  };
  const state = engineApi.createState(tied, configApi.DEFAULT_CONFIG);
  assert.strictEqual(state.solution.optimalValue, 10);
  assert.strictEqual(state.solution.optimalSets.length, 2);

  for (const setIds of state.solution.optimalSets) {
    const res = engineApi.evaluate({ ...state, selectedIds: setIds }, configApi.DEFAULT_CONFIG);
    assert.strictEqual(res.isPerfect, true, 'Every tied optimal set must be Perfect');
    assert.strictEqual(res.stars, 3);
    assert.strictEqual(res.bonusCoins, 3);
  }

  // Test >=90% tier (value 9 / 10 -> 3 stars +2)
  const near = engineApi.evaluate(
    { ...state, selectedIds: ['a', 'c'] },
    configApi.DEFAULT_CONFIG
  );
  assert.strictEqual(near.totalValue, 9);
  assert.strictEqual(near.isPerfect, false);
  assert.strictEqual(near.stars, 3);
  assert.strictEqual(near.bonusCoins, 2);
  assert.strictEqual(near.coinsEarned, 11);

  // Test >=60% tier (value 6 / 10 -> 2 stars +1)
  const good = engineApi.evaluate(
    { ...state, selectedIds: ['d'] },
    configApi.DEFAULT_CONFIG
  );
  assert.strictEqual(good.totalValue, 6);
  assert.strictEqual(good.stars, 2);
  assert.strictEqual(good.bonusCoins, 1);

  // Test <60% tier (value 5 / 10 -> 1 star +0)
  const low = engineApi.evaluate(
    { ...state, selectedIds: ['a'] },
    configApi.DEFAULT_CONFIG
  );
  assert.strictEqual(low.totalValue, 5);
  assert.strictEqual(low.stars, 1);
  assert.strictEqual(low.bonusCoins, 0);

  // Test maxCoins cap & valueMultiplier
  const capCfg = clone(configApi.DEFAULT_CONFIG);
  capCfg.reward.valueMultiplier = 2;
  capCfg.reward.maxCoins = 12;
  const capped = engineApi.evaluate({ ...state, selectedIds: ['a', 'b'] }, capCfg);
  assert.strictEqual(capped.coinsEarned, 12);

  // Exceeding 8 items throws cleanly
  const nineItems = Array.from({ length: 9 }, (_, i) => ({
    id: 'x' + i, type: 'coins', name: 'c', art: 'coins', weight: 1, value: 1
  }));
  assert.throws(() => engineApi.solveOptimal(nineItems, 5), /exceeds max/);
}

function testGeneratorAcrossSeedsAndInvalidConfigs() {
  const repeatCfg = clone(configApi.DEFAULT_CONFIG);
  repeatCfg.generator.allowDuplicateItems = true;
  const oneType = itemsApi.DEFAULT_ITEMS.filter(item => item.id === 'diamond');
  assert.strictEqual(itemsApi.validateCatalog(oneType, configApi.DEFAULT_CONFIG).ok, false);
  const repeated = generatorApi.generateChallenge({
    difficulty: 'easy', config: repeatCfg, catalog: oneType, rng: makeRng(42)
  });
  assert.strictEqual(new Set(repeated.items.map(item => item.id)).size, 4);
  assert.ok(repeated.items.every(item => item.type === 'diamond'));
  assert.strictEqual(itemsApi.validateCatalog([], repeatCfg).ok, false);

  const perDiff = {};
  const sampleSeeds = [101, 2719, 8843, 31337, 99123];
  const allSeeds = [...sampleSeeds, 1001, 1002, 1003, 1004, 1005, 4201, 5519, 6731, 7907, 12345];
  for (const diff of ['easy', 'normal', 'hard']) {
    const diffCfg = configApi.DEFAULT_CONFIG.difficulties[diff];
    perDiff[diff] = [];
    for (const seed of allSeeds) {
      const ch = generatorApi.generateChallenge({
        difficulty: diff,
        config: configApi.DEFAULT_CONFIG,
        catalog: itemsApi.DEFAULT_ITEMS,
        rng: makeRng(seed)
      });
      assert.strictEqual(ch.items.length, diffCfg.itemCount);
      assert.ok(ch.capacity >= diffCfg.capacity[0] && ch.capacity <= diffCfg.capacity[1]);
      // Unique instance IDs and unique types (allowDuplicateItems=false)
      assert.strictEqual(new Set(ch.items.map(x => x.id)).size, ch.items.length);
      assert.strictEqual(new Set(ch.items.map(x => x.type)).size, ch.items.length);
      // Every item fits alone, sum exceeds capacity
      const sumW = ch.items.reduce((s, x) => s + x.weight, 0);
      assert.ok(sumW > ch.capacity, diff + ' sumW must exceed capacity');
      for (const item of ch.items) {
        assert.ok(item.weight <= ch.capacity);
        assert.ok(item.weight >= diffCfg.weight[0] && item.weight <= diffCfg.weight[1]);
        assert.ok(item.value >= diffCfg.value[0] && item.value <= diffCfg.value[1]);
      }
      // Cross-check with independent brute-force solver
      const indep = independentSolve(ch.items, ch.capacity);
      assert.strictEqual(ch.solution.optimalValue, indep.best);
      assert.strictEqual(ch.solution.optimalSets.length, indep.sets.length);
      for (const set of ch.solution.optimalSets) {
        assert.ok(set.length >= configApi.DEFAULT_CONFIG.generator.minOptimalItems);
      }

      // Deterministic check
      const again = generatorApi.generateChallenge({
        difficulty: diff,
        config: configApi.DEFAULT_CONFIG,
        catalog: itemsApi.DEFAULT_ITEMS,
        rng: makeRng(seed)
      });
      assert.deepStrictEqual(again, ch);

      if (perDiff[diff].length < 5) {
        perDiff[diff].push({
          seed,
          difficulty: ch.difficulty,
          capacity: ch.capacity,
          attemptsUsed: ch.attemptsUsed,
          items: ch.items,
          optimalValue: ch.solution.optimalValue,
          optimalSets: ch.solution.optimalSets
        });
      }
    }
  }

  // Test allowMultipleOptimalSets = false strictly prevents ties
  const noTieCfg = clone(configApi.DEFAULT_CONFIG);
  noTieCfg.generator.allowMultipleOptimalSets = false;
  const noTie = generatorApi.generateChallenge({
    difficulty: 'normal',
    config: noTieCfg,
    catalog: itemsApi.DEFAULT_ITEMS,
    rng: makeRng(42)
  });
  assert.strictEqual(noTie.solution.optimalSets.length, 1);

  // Test invalid config throws clear error
  const badCfg = clone(configApi.DEFAULT_CONFIG);
  badCfg.difficulties.easy.itemCount = 9;
  assert.throws(
    () => generatorApi.generateChallenge({ difficulty: 'easy', config: badCfg, rng: makeRng(1) }),
    /Invalid Merchant Raid config/
  );

  // Test impossible constraint exhausts maxAttempts cleanly (never infinite loops)
  const impossibleCfg = clone(configApi.DEFAULT_CONFIG);
  impossibleCfg.generator.minOptimalItems = 4;
  impossibleCfg.generator.maxAttempts = 10;
  impossibleCfg.difficulties.easy.capacity = [5, 5];
  impossibleCfg.difficulties.easy.weight = [3, 4];
  assert.throws(
    () => generatorApi.generateChallenge({ difficulty: 'easy', config: impossibleCfg, rng: makeRng(1) }),
    /after 10 attempts/
  );

  // Verify browser VM compatibility with real lexical const GameRandom (no reset called!)
  const ctx = { globalThis: null };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(randomPath, 'utf8'), ctx);
  for (const f of ['config.js', 'items.js', 'engine.js', 'generator.js']) {
    vm.runInContext(fs.readFileSync(path.join(raidDir, f), 'utf8'), ctx);
  }
  vm.runInContext('GameRandom.reset(777);', ctx);
  const vmCh = vm.runInContext('MerchantRaidGenerator.generateChallenge({difficulty:"easy"})', ctx);
  assert.strictEqual(vmCh.items.length, 4);

  return perDiff;
}

testReferenceFixtureAndSelectionRules();
testTiedOptimalSetsAndRewardTiers();
const samples = testGeneratorAcrossSeedsAndInvalidConfigs();

const outDir = path.join(rootDir, 'temp', 'merchant-4');
fs.mkdirSync(outDir, { recursive: true });
const samplePath = path.join(outDir, 'samples.json');
fs.writeFileSync(samplePath, JSON.stringify(samples, null, 2), 'utf8');

console.log('PASS: Merchant Raid Phase 4 engine & generator verified.');
console.log('Samples written:', samplePath);
