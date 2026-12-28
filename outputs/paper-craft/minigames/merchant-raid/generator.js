// Merchant Raid — Pure challenge generator (UMD, browser + Node, injected RNG, zero DOM/save side effects).
(function (root, factory) {
  const isNode = typeof module !== 'undefined' && module.exports;
  const cfgApi = isNode
    ? require('./config.js')
    : typeof MerchantRaidConfig !== 'undefined'
      ? MerchantRaidConfig
      : root && root.MerchantRaidConfig;
  const itemsApi = isNode
    ? require('./items.js')
    : typeof MerchantRaidItems !== 'undefined'
      ? MerchantRaidItems
      : root && root.MerchantRaidItems;
  const engineApi = isNode
    ? require('./engine.js')
    : typeof MerchantRaidEngine !== 'undefined'
      ? MerchantRaidEngine
      : root && root.MerchantRaidEngine;
  const defaultRng =
    typeof GameRandom !== 'undefined'
      ? GameRandom
      : root && root.GameRandom
        ? root.GameRandom
        : null;

  const api = factory(cfgApi, itemsApi, engineApi, defaultRng);
  if (isNode) {
    module.exports = api;
  }
  if (root) {
    root.MerchantRaidGenerator = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (configApi, itemsApi, engineApi, defaultRng) {
  'use strict';

  function resolveRng(rng) {
    const target = rng || defaultRng;
    if (target && typeof target.integer === 'function') return target;
    throw new Error('MerchantRaidGenerator: rng with integer(limit) is required');
  }

  function randomIntInRange(rng, range) {
    const [min, max] = range;
    if (max <= min) return min;
    return min + rng.integer(max - min + 1);
  }

  // Pick one entry using integer weighted sampling (avoids float drift & respects spawnWeight).
  function pickWeightedIndex(rng, pool) {
    const weights = pool.map(item => Math.max(1, Math.round(item.spawnWeight * 1000)));
    const total = weights.reduce((sum, w) => sum + w, 0);
    let ticket = rng.integer(total);
    for (let i = 0; i < pool.length; i++) {
      ticket -= weights[i];
      if (ticket < 0) return i;
    }
    return pool.length - 1;
  }

  function countDistinctFeasibleValues(items, capacity) {
    const n = items.length;
    const totalMasks = 1 << n;
    const values = new Set();
    for (let mask = 1; mask < totalMasks; mask++) {
      let w = 0;
      let v = 0;
      for (let i = 0; i < n; i++) {
        if (mask & (1 << i)) {
          w += items[i].weight;
          if (w > capacity) break;
          v += items[i].value;
        }
      }
      if (w <= capacity) values.add(v);
    }
    return values.size;
  }

  function checkCandidate(items, capacity, solution, genCfg) {
    // 1. Every item must fit alone.
    for (const item of items) {
      if (item.weight > capacity) return false;
    }
    // 2. All items together must exceed capacity.
    const totalWeight = items.reduce((sum, x) => sum + x.weight, 0);
    if (totalWeight <= capacity) return false;
    // 3. Multiple distinct feasible values should exist.
    if (countDistinctFeasibleValues(items, capacity) < 3) return false;
    // 4. Optimal set size rule.
    if (!solution.optimalSets.length) return false;
    for (const set of solution.optimalSets) {
      if (set.length < genCfg.minOptimalItems) return false;
    }
    // 5. Tie rule.
    if (!genCfg.allowMultipleOptimalSets && solution.optimalSets.length > 1) {
      return false;
    }
    return true;
  }

  /**
   * Generate a validated Merchant Raid challenge using injected `rng.integer(limit)`.
   * Never mutates or resets `GameRandom` global seed.
   * @param {{difficulty?:string,config?:object,catalog?:readonly object[],rng?:{integer:(limit:number)=>number}}} [options]
   */
  function generateChallenge(options) {
    const opts = options || {};
    const config = opts.config || configApi.DEFAULT_CONFIG;
    configApi.assertValidConfig(config);

    const catalog = opts.catalog || itemsApi.DEFAULT_ITEMS;
    itemsApi.assertValidCatalog(catalog, config);

    const difficultyKey = opts.difficulty || 'normal';
    const diff = configApi.getDifficultyConfig(difficultyKey, config);
    const genCfg = config.generator;
    const rng = resolveRng(opts.rng);

    const eligibleBase = itemsApi.getEligibleItems(catalog, diff);
    if (!genCfg.allowDuplicateItems && eligibleBase.length < diff.itemCount) {
      throw new Error(
        'Cannot generate "' + difficultyKey + '": need ' + diff.itemCount +
        ' unique eligible items, found ' + eligibleBase.length
      );
    }
    if (eligibleBase.length === 0) {
      throw new Error('Cannot generate "' + difficultyKey + '": no eligible items');
    }

    for (let attempt = 1; attempt <= genCfg.maxAttempts; attempt++) {
      const capacity = randomIntInRange(rng, diff.capacity);
      // Narrow eligible pool to items whose minimum effective weight can fit capacity alone.
      const fittingPool = eligibleBase.filter(x => x.effectiveWeight[0] <= capacity);
      if (!genCfg.allowDuplicateItems && fittingPool.length < diff.itemCount) continue;
      if (fittingPool.length === 0) continue;

      const available = fittingPool.slice();
      const items = [];
      let validSample = true;

      for (let i = 0; i < diff.itemCount; i++) {
        const idx = pickWeightedIndex(rng, available);
        const def = genCfg.allowDuplicateItems ? available[idx] : available.splice(idx, 1)[0];
        const maxFitWeight = Math.min(def.effectiveWeight[1], capacity);
        if (maxFitWeight < def.effectiveWeight[0]) {
          validSample = false;
          break;
        }
        const weight = randomIntInRange(rng, [def.effectiveWeight[0], maxFitWeight]);
        const value = randomIntInRange(rng, def.effectiveValue);
        items.push(
          Object.freeze({
            id: 'item-' + (i + 1),
            type: def.id,
            name: def.name,
            art: def.art,
            weight,
            value
          })
        );
      }

      if (!validSample) continue;
      const solution = engineApi.solveOptimal(items, capacity);
      if (checkCandidate(items, capacity, solution, genCfg)) {
        return Object.freeze({
          difficulty: difficultyKey,
          capacity,
          items: Object.freeze(items),
          solution,
          attemptsUsed: attempt
        });
      }
    }

    throw new Error(
      'Failed to generate valid Merchant Raid challenge for "' + difficultyKey +
      '" after ' + genCfg.maxAttempts + ' attempts'
    );
  }

  return Object.freeze({
    generateChallenge,
    pickWeightedIndex,
    countDistinctFeasibleValues
  });
});
