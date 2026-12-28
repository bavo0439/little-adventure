// Merchant Raid — Cargo item catalog & validation (no DOM, browser + Node compatible).
(function (root, factory) {
  const configApi =
    typeof module !== 'undefined' && module.exports
      ? require('./config.js')
      : root && root.MerchantRaidConfig;
  const api = factory(configApi);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.MerchantRaidItems = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (configApi) {
  'use strict';

  /**
   * @typedef {import('./config.js').ItemDef} ItemDef
   * @typedef {import('./config.js').NumericRange} NumericRange
   * @typedef {import('./config.js').DifficultyConfig} DifficultyConfig
   * @typedef {import('./config.js').MerchantRaidConfigSchema} MerchantRaidConfigSchema
   */

  /**
   * Item definition narrowed to its effective overlap with a difficulty config.
   * @typedef {ItemDef & {effectiveWeight:NumericRange,effectiveValue:NumericRange}} EligibleItem
   */

  /** @type {readonly ItemDef[]} */
  const DEFAULT_ITEMS = Object.freeze([
    Object.freeze({
      id: 'diamond',
      name: 'เพชร',
      art: 'diamond',
      enabled: true,
      weight: Object.freeze([1, 4]),
      value: Object.freeze([4, 18]),
      spawnWeight: 1.0
    }),
    Object.freeze({
      id: 'ring',
      name: 'แหวนทอง',
      art: 'ring',
      enabled: true,
      weight: Object.freeze([1, 3]),
      value: Object.freeze([3, 14]),
      spawnWeight: 1.0
    }),
    Object.freeze({
      id: 'coins',
      name: 'ถุงเงิน',
      art: 'coins',
      enabled: true,
      weight: Object.freeze([1, 6]),
      value: Object.freeze([2, 16]),
      spawnWeight: 1.2
    }),
    Object.freeze({
      id: 'silk',
      name: 'ม้วนผ้าไหม',
      art: 'silk',
      enabled: true,
      weight: Object.freeze([2, 7]),
      value: Object.freeze([3, 15]),
      spawnWeight: 1.0
    }),
    Object.freeze({
      id: 'vase',
      name: 'แจกันลายคราม',
      art: 'vase',
      enabled: true,
      weight: Object.freeze([2, 8]),
      value: Object.freeze([4, 19]),
      spawnWeight: 1.0
    }),
    Object.freeze({
      id: 'trophy',
      name: 'ถ้วยทอง',
      art: 'trophy',
      enabled: true,
      weight: Object.freeze([2, 9]),
      value: Object.freeze([4, 22]),
      spawnWeight: 0.9
    }),
    Object.freeze({
      id: 'spice',
      name: 'กระสอบเครื่องเทศ',
      art: 'spice',
      enabled: true,
      weight: Object.freeze([1, 9]),
      value: Object.freeze([2, 16]),
      spawnWeight: 1.1
    }),
    Object.freeze({
      id: 'crown',
      name: 'มงกุฎทอง',
      art: 'crown',
      enabled: true,
      weight: Object.freeze([2, 11]),
      value: Object.freeze([5, 30]),
      spawnWeight: 0.8
    }),
    Object.freeze({
      id: 'barrel',
      name: 'ถังสินค้า',
      art: 'barrel',
      enabled: true,
      weight: Object.freeze([3, 14]),
      value: Object.freeze([3, 20]),
      spawnWeight: 1.1
    }),
    Object.freeze({
      id: 'chest',
      name: 'หีบสมบัติ',
      art: 'chest',
      enabled: true,
      weight: Object.freeze([4, 15]),
      value: Object.freeze([5, 28]),
      spawnWeight: 0.8
    })
  ]);

  /**
   * Compute intersection of two numeric ranges, or null if disjoint.
   * @param {NumericRange} a
   * @param {NumericRange} b
   * @returns {NumericRange|null}
   */
  function intersectRange(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== 2 || b.length !== 2) {
      return null;
    }
    const min = Math.max(a[0], b[0]);
    const max = Math.min(a[1], b[1]);
    return min <= max ? [min, max] : null;
  }

  function validateRangeLocal(range, label) {
    if (configApi && typeof configApi.validateRange === 'function') {
      return configApi.validateRange(range, label, { integer: true, minAllowed: 1 });
    }
    if (!Array.isArray(range) || range.length !== 2) {
      return [label + ': must be a [min, max] pair'];
    }
    const [min, max] = range;
    if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1 || max < 1 || min > max) {
      return [label + ': must be valid positive integers with min <= max'];
    }
    return [];
  }

  /**
   * Return enabled catalog items whose weight and value ranges overlap the difficulty.
   * Items with no overlap are skipped.
   * @param {readonly ItemDef[]} catalog
   * @param {DifficultyConfig} difficultyConfig
   * @returns {EligibleItem[]}
   */
  function getEligibleItems(catalog, difficultyConfig) {
    if (!Array.isArray(catalog) || !difficultyConfig) return [];
    const eligible = [];
    for (const item of catalog) {
      if (!item || !item.enabled) continue;
      const effectiveWeight = intersectRange(item.weight, difficultyConfig.weight);
      const effectiveValue = intersectRange(item.value, difficultyConfig.value);
      if (!effectiveWeight || !effectiveValue) continue;
      eligible.push({
        ...item,
        effectiveWeight,
        effectiveValue
      });
    }
    return eligible;
  }

  /**
   * Validate a cargo catalog against an optional config object.
   * Checks required fields, duplicate IDs, ranges, spawnWeight, and eligible counts per difficulty.
   * @param {readonly ItemDef[]} catalog
   * @param {MerchantRaidConfigSchema} [config]
   * @returns {{ok:boolean,errors:string[],eligibleByDifficulty:Object.<string, EligibleItem[]>}}
   */
  function validateCatalog(catalog, config) {
    const errors = [];
    /** @type {Object.<string, EligibleItem[]>} */
    const eligibleByDifficulty = {};

    if (!Array.isArray(catalog) || catalog.length === 0) {
      return {
        ok: false,
        errors: ['catalog: must be a non-empty array'],
        eligibleByDifficulty
      };
    }

    const seenIds = new Set();
    catalog.forEach((item, index) => {
      const prefix = 'catalog[' + index + ']';
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        errors.push(prefix + ': must be an object');
        return;
      }
      if (typeof item.id !== 'string' || !item.id.trim()) {
        errors.push(prefix + '.id: must be a non-empty string');
      } else if (seenIds.has(item.id)) {
        errors.push(prefix + '.id: duplicate id "' + item.id + '"');
      } else {
        seenIds.add(item.id);
      }
      if (typeof item.name !== 'string' || !item.name.trim()) {
        errors.push(prefix + '.name: must be a non-empty string');
      }
      if (typeof item.art !== 'string' || !item.art.trim()) {
        errors.push(prefix + '.art: must be a non-empty string');
      }
      if (typeof item.enabled !== 'boolean') {
        errors.push(prefix + '.enabled: must be a boolean');
      }
      errors.push(...validateRangeLocal(item.weight, prefix + '.weight'));
      errors.push(...validateRangeLocal(item.value, prefix + '.value'));
      if (typeof item.spawnWeight !== 'number' || !Number.isFinite(item.spawnWeight) || item.spawnWeight <= 0) {
        errors.push(prefix + '.spawnWeight: must be a positive finite number');
      }
    });

    const cfg = config || (configApi && configApi.DEFAULT_CONFIG);
    if (cfg && cfg.difficulties && typeof cfg.difficulties === 'object') {
      for (const [key, diff] of Object.entries(cfg.difficulties)) {
        const eligible = getEligibleItems(catalog, diff);
        eligibleByDifficulty[key] = eligible;
        const requiredTypes = cfg.generator?.allowDuplicateItems ? 1 : diff.itemCount;
        if (eligible.length < requiredTypes) {
          errors.push(
            'difficulties.' + key + ': needs at least ' + requiredTypes +
            ' eligible items, found ' + eligible.length
          );
        }
      }
    }

    return {
      ok: errors.length === 0,
      errors,
      eligibleByDifficulty
    };
  }

  /**
   * Throw an Error listing all catalog validation failures.
   * @param {readonly ItemDef[]} catalog
   * @param {MerchantRaidConfigSchema} [config]
   * @returns {readonly ItemDef[]}
   */
  function assertValidCatalog(catalog, config) {
    const result = validateCatalog(catalog, config);
    if (!result.ok) {
      throw new Error('Invalid Merchant Raid catalog:\n- ' + result.errors.join('\n- '));
    }
    return catalog;
  }

  return Object.freeze({
    DEFAULT_ITEMS,
    intersectRange,
    getEligibleItems,
    validateCatalog,
    assertValidCatalog
  });
});
