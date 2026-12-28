// Merchant Raid — Pure game engine (UMD, browser + Node, zero DOM/save/currency side effects).
(function (root, factory) {
  const cfgApi =
    typeof module !== 'undefined' && module.exports
      ? require('./config.js')
      : typeof MerchantRaidConfig !== 'undefined'
        ? MerchantRaidConfig
        : root && root.MerchantRaidConfig;
  const api = factory(cfgApi);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.MerchantRaidEngine = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (configApi) {
  'use strict';

  const MAX_ITEM_COUNT = (configApi && configApi.MAX_ITEM_COUNT) || 8;

  function resolveConfig(config) {
    const cfg = config || (configApi && configApi.DEFAULT_CONFIG);
    if (!cfg) throw new Error('MerchantRaidEngine: missing config');
    return cfg;
  }

  function validateItemsAndCapacity(items, capacity) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('items: must be a non-empty array');
    }
    if (items.length > MAX_ITEM_COUNT) {
      throw new Error('items: count (' + items.length + ') exceeds max (' + MAX_ITEM_COUNT + ')');
    }
    if (!Number.isInteger(capacity) || capacity < 1) {
      throw new Error('capacity: must be a positive integer');
    }
    const seen = new Set();
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item || typeof item.id !== 'string' || !item.id.trim()) {
        throw new Error('items[' + i + '].id: must be a non-empty string');
      }
      if (seen.has(item.id)) {
        throw new Error('items[' + i + '].id: duplicate instance id "' + item.id + '"');
      }
      seen.add(item.id);
      if (!Number.isInteger(item.weight) || item.weight < 1) {
        throw new Error('items[' + i + '].weight: must be a positive integer');
      }
      if (!Number.isInteger(item.value) || item.value < 1) {
        throw new Error('items[' + i + '].value: must be a positive integer');
      }
    }
  }

  /**
   * Solve the 0/1 knapsack problem exhaustively for <= 8 items (<= 256 subsets).
   * Preserves all tied optimal sets so any optimal combination earns Perfect.
   * @param {readonly import('./config.js').CargoItem[]} items
   * @param {number} capacity
   * @returns {{optimalValue:number,optimalWeight:number,optimalIds:string[],optimalSets:string[][]}}
   */
  function solveOptimal(items, capacity) {
    validateItemsAndCapacity(items, capacity);
    const n = items.length;
    const totalMasks = 1 << n;
    let optimalValue = 0;
    let optimalSets = [];
    let optimalWeights = [];

    for (let mask = 0; mask < totalMasks; mask++) {
      let w = 0;
      let v = 0;
      for (let i = 0; i < n; i++) {
        if (mask & (1 << i)) {
          w += items[i].weight;
          if (w > capacity) break;
          v += items[i].value;
        }
      }
      if (w > capacity) continue;
      if (v > optimalValue) {
        optimalValue = v;
        const ids = [];
        for (let i = 0; i < n; i++) if (mask & (1 << i)) ids.push(items[i].id);
        optimalSets = [ids];
        optimalWeights = [w];
      } else if (v === optimalValue) {
        const ids = [];
        for (let i = 0; i < n; i++) if (mask & (1 << i)) ids.push(items[i].id);
        optimalSets.push(ids);
        optimalWeights.push(w);
      }
    }

    return Object.freeze({
      optimalValue,
      optimalWeight: optimalWeights[0] || 0,
      optimalIds: Object.freeze((optimalSets[0] || []).slice()),
      optimalSets: Object.freeze(optimalSets.map(set => Object.freeze(set.slice())))
    });
  }

  /**
   * Compute weight/value totals for a selection against capacity.
   * Validates that every selectedId exists and is not duplicated.
   */
  function getTotals(items, selectedIds, capacity) {
    const byId = new Map();
    for (const item of items) byId.set(item.id, item);

    const seen = new Set();
    let totalWeight = 0;
    let totalValue = 0;
    const ids = Array.isArray(selectedIds) ? selectedIds : [];
    for (const id of ids) {
      if (!byId.has(id)) {
        throw new Error('Unknown selected item id: ' + id);
      }
      if (seen.has(id)) {
        throw new Error('Duplicate selected item id: ' + id);
      }
      seen.add(id);
      const item = byId.get(id);
      totalWeight += item.weight;
      totalValue += item.value;
    }
    const remainingWeight = capacity - totalWeight;
    const isOverweight = totalWeight > capacity;
    return Object.freeze({
      count: seen.size,
      totalWeight,
      totalValue,
      remainingWeight,
      overWeight: isOverweight ? totalWeight - capacity : 0,
      isFull: totalWeight === capacity,
      isOverweight
    });
  }

  function createState(challenge, config) {
    resolveConfig(config);
    if (!challenge || typeof challenge !== 'object') {
      throw new Error('challenge: must be an object');
    }
    validateItemsAndCapacity(challenge.items, challenge.capacity);
    const items = Object.freeze(challenge.items.map(item => Object.freeze({ ...item })));
    const solution = challenge.solution && typeof challenge.solution.optimalValue === 'number'
      ? challenge.solution
      : solveOptimal(items, challenge.capacity);
    const selectedIds = Object.freeze(
      Array.isArray(challenge.selectedIds) ? challenge.selectedIds.slice() : []
    );
    // Validate initial selection if supplied
    getTotals(items, selectedIds, challenge.capacity);

    return Object.freeze({
      phase: challenge.phase || 'playing',
      difficulty: challenge.difficulty || 'normal',
      capacity: challenge.capacity,
      items,
      selectedIds,
      solution,
      visitId: challenge.visitId ?? null,
      result: challenge.result ?? null
    });
  }

  function selectItem(state, itemId, config) {
    const cfg = resolveConfig(config);
    const currentTotals = getTotals(state.items, state.selectedIds, state.capacity);
    if (state.phase !== 'playing') {
      return { ok: false, reason: 'not_playing', state, totals: currentTotals, overWeight: 0, remainingWeight: currentTotals.remainingWeight };
    }
    const item = state.items.find(x => x.id === itemId);
    if (!item) {
      return { ok: false, reason: 'unknown_item', state, totals: currentTotals, overWeight: 0, remainingWeight: currentTotals.remainingWeight };
    }
    if (state.selectedIds.includes(itemId)) {
      return { ok: false, reason: 'already_selected', state, totals: currentTotals, overWeight: 0, remainingWeight: currentTotals.remainingWeight };
    }
    const nextWeight = currentTotals.totalWeight + item.weight;
    if (!cfg.rules.allowOverweight && nextWeight > state.capacity) {
      return {
        ok: false,
        reason: 'overweight',
        state,
        totals: currentTotals,
        overWeight: nextWeight - state.capacity,
        remainingWeight: currentTotals.remainingWeight
      };
    }
    const nextSelected = Object.freeze([...state.selectedIds, itemId]);
    const nextTotals = getTotals(state.items, nextSelected, state.capacity);
    const nextState = Object.freeze({ ...state, selectedIds: nextSelected });
    return {
      ok: true,
      reason: null,
      state: nextState,
      totals: nextTotals,
      overWeight: nextTotals.overWeight,
      remainingWeight: nextTotals.remainingWeight
    };
  }

  function removeItem(state, itemId, config) {
    const cfg = resolveConfig(config);
    const currentTotals = getTotals(state.items, state.selectedIds, state.capacity);
    if (state.phase !== 'playing') {
      return { ok: false, reason: 'not_playing', state, totals: currentTotals };
    }
    if (!cfg.rules.allowUndo) {
      return { ok: false, reason: 'undo_disabled', state, totals: currentTotals };
    }
    if (!state.selectedIds.includes(itemId)) {
      return { ok: false, reason: 'not_selected', state, totals: currentTotals };
    }
    const nextSelected = Object.freeze(state.selectedIds.filter(id => id !== itemId));
    const nextTotals = getTotals(state.items, nextSelected, state.capacity);
    const nextState = Object.freeze({ ...state, selectedIds: nextSelected });
    return { ok: true, reason: null, state: nextState, totals: nextTotals };
  }

  function toggleItem(state, itemId, config) {
    return state.selectedIds.includes(itemId)
      ? removeItem(state, itemId, config)
      : selectItem(state, itemId, config);
  }

  function resetSelection(state, config) {
    const cfg = resolveConfig(config);
    const currentTotals = getTotals(state.items, state.selectedIds, state.capacity);
    if (state.phase !== 'playing') {
      return { ok: false, reason: 'not_playing', state, totals: currentTotals };
    }
    if (!cfg.rules.allowReset) {
      return { ok: false, reason: 'reset_disabled', state, totals: currentTotals };
    }
    const nextSelected = Object.freeze([]);
    const nextTotals = getTotals(state.items, nextSelected, state.capacity);
    const nextState = Object.freeze({ ...state, selectedIds: nextSelected });
    return { ok: true, reason: null, state: nextState, totals: nextTotals };
  }

  function canConfirm(state, config) {
    const cfg = resolveConfig(config);
    if (state.phase !== 'playing') {
      return { ok: false, reason: 'not_playing' };
    }
    const totals = getTotals(state.items, state.selectedIds, state.capacity);
    if (totals.count < cfg.rules.minItemsToConfirm) {
      return { ok: false, reason: totals.count === 0 ? 'empty' : 'too_few' };
    }
    if (!cfg.rules.allowOverweight && totals.isOverweight) {
      return { ok: false, reason: 'overweight' };
    }
    return { ok: true, reason: null };
  }

  function evaluate(state, config) {
    const cfg = resolveConfig(config);
    const totals = getTotals(state.items, state.selectedIds, state.capacity);
    const solution = state.solution || solveOptimal(state.items, state.capacity);
    const optimalValue = solution.optimalValue;
    const isPerfect = optimalValue > 0 ? totals.totalValue === optimalValue : totals.totalValue === 0;
    const ratio = isPerfect ? 1 : (optimalValue > 0 ? totals.totalValue / optimalValue : 0);

    const tiers = cfg.reward.tiers;
    let matchedTier = tiers[tiers.length - 1];
    for (const tier of tiers) {
      if (ratio >= tier.minRatio) {
        matchedTier = tier;
        break;
      }
    }

    const baseCoins = Math.floor(totals.totalValue * cfg.reward.valueMultiplier);
    let coinsEarned = baseCoins + matchedTier.bonusCoins;
    if (cfg.reward.maxCoins !== null) {
      coinsEarned = Math.min(coinsEarned, cfg.reward.maxCoins);
    }

    return Object.freeze({
      totalWeight: totals.totalWeight,
      totalValue: totals.totalValue,
      optimalValue,
      optimalIds: solution.optimalIds,
      optimalSets: solution.optimalSets,
      ratio,
      stars: matchedTier.stars,
      bonusCoins: matchedTier.bonusCoins,
      coinsEarned,
      tierLabel: matchedTier.label,
      isPerfect
    });
  }

  function confirm(state, config) {
    const cfg = resolveConfig(config);
    const check = canConfirm(state, cfg);
    if (!check.ok) {
      return { ok: false, reason: check.reason, state, result: state.result };
    }
    const result = evaluate(state, cfg);
    const nextState = Object.freeze({ ...state, phase: 'result', result });
    return { ok: true, reason: null, state: nextState, result };
  }

  return Object.freeze({
    MAX_ITEM_COUNT,
    solveOptimal,
    getTotals,
    createState,
    selectItem,
    removeItem,
    toggleItem,
    resetSelection,
    canConfirm,
    evaluate,
    confirm
  });
});
