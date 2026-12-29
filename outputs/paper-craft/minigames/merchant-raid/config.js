// Merchant Raid — Configuration & JSDoc data schemas (no DOM, browser + Node compatible).
(function (root, factory) {
  // api รวมค่าตั้งต้นและตัวตรวจสอบที่ส่งให้หน้าเกมกับชุดทดสอบ เปลี่ยนชื่อที่ส่งออกแล้วผู้เรียกต้องเปลี่ยนตาม
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.MerchantRaidConfig = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /**
   * Closed numeric interval `[min, max]`.
   * @typedef {[number, number]} NumericRange
   */

  /**
   * Difficulty settings for a single raid board.
   * @typedef {Object} DifficultyConfig
   * @property {string} id
   * @property {string} label
   * @property {number} itemCount
   * @property {NumericRange} capacity
   * @property {NumericRange} weight
   * @property {NumericRange} value
   * @property {boolean} showRemaining
   * @property {number} columns
   */

  /**
   * Cargo item template stored in `items.js`.
   * @typedef {Object} ItemDef
   * @property {string} id - Unique item type identifier.
   * @property {string} name - Thai display name.
   * @property {string} art - Artwork key used by `art/cargo.js`.
   * @property {boolean} enabled
   * @property {NumericRange} weight - Inclusive weight range in kg.
   * @property {NumericRange} value - Inclusive coin value range.
   * @property {number} spawnWeight - Relative sampling weight (> 0).
   */

  /**
   * Concrete item instance placed on the deck for a generated challenge.
   * Separates instance `id` from catalog `type`.
   * @typedef {Object} CargoItem
   * @property {string} id - Unique instance id within one challenge.
   * @property {string} type - Matches `ItemDef.id`.
   * @property {string} name
   * @property {string} art
   * @property {number} weight
   * @property {number} value
   */

  /**
   * Reward tier evaluated from highest `minRatio` down.
   * @typedef {Object} RewardTier
   * @property {number} minRatio - Inclusive fraction in [0, 1].
   * @property {number} stars - 1..3 stars.
   * @property {number} bonusCoins - Non-negative integer bonus.
   * @property {string} label
   */

  /**
   * Active challenge state schema (used by Phase 4+ engine/controller).
   * @typedef {Object} ChallengeState
   * @property {'playing'|'confirming'|'result'|'closed'} phase
   * @property {string} difficulty
   * @property {number} capacity
   * @property {CargoItem[]} items
   * @property {string[]} selectedIds
   * @property {string|null} [visitId]
   */

  /**
   * Evaluated raid result schema (computed once per challenge).
   * @typedef {Object} RaidResult
   * @property {number} totalWeight
   * @property {number} totalValue
   * @property {number} optimalValue
   * @property {string[]} optimalIds
   * @property {number} ratio
   * @property {number} stars
   * @property {number} bonusCoins
   * @property {number} coinsEarned
   * @property {boolean} isPerfect
   */

  /**
   * Full Merchant Raid configuration schema.
   * @typedef {Object} MerchantRaidConfigSchema
   * @property {Object.<string, DifficultyConfig>} difficulties
   * @property {{minOptimalItems:number,allowDuplicateItems:boolean,allowMultipleOptimalSets:boolean,maxAttempts:number}} generator
   * @property {{allowUndo:boolean,allowReset:boolean,allowOverweight:boolean,minItemsToConfirm:number,tapEnabled:boolean,dragEnabled:boolean,dragThresholdPx:number}} rules
   * @property {{showTotalValue:boolean,showWeightBar:boolean,showBestSolution:boolean,showItemName:boolean}} display
   * @property {{enabled:boolean,loadMs:number,returnMs:number,bounceMs:number,warnMs:number,sailInMs:number,ladderDropMs:number,ladderPullMs:number,sailOutMs:number,countRewardMs:number,maxBoatSinkRatio:number}} animation
   * @property {{valueMultiplier:number,maxCoins:(number|null),tiers:RewardTier[]}} reward
   * @property {{keepChallengeOnBack:boolean,rewardOncePerVisit:boolean}} map
   */

  // MAX_ITEM_COUNT เพดานจำนวนสินค้าต่อโจทย์ (ชิ้น) เพิ่มแล้วตัวตรวจยอมรับชุดใหญ่ขึ้น แต่จำนวนชุดย่อยที่ต้องหาคำตอบเพิ่มเร็ว
  const MAX_ITEM_COUNT = 8;

  // DEFAULT_CONFIG ค่าตั้งต้นของเกมปล้นเรือ สวิตช์ทุกตัวใช้ true เพื่อเปิดและ false เพื่อปิด รหัสและข้อความไม่มีหน่วย
  /** @type {MerchantRaidConfigSchema} */
  const DEFAULT_CONFIG = Object.freeze({
    // difficulties ตารางแยกตามระดับ ใช้กติกาฟิลด์เดียวกันทุกแถว ช่วง [ต่ำสุด, สูงสุด] สุ่มเป็นจำนวนเต็มรวมปลายทั้งสอง
    difficulties: Object.freeze({
      // easy ระดับง่าย id ใช้เลือกโปรไฟล์ เปลี่ยนต้องให้ตรงกับผู้เรียก label เปลี่ยนชื่อที่แสดง
      easy: Object.freeze({
        id: 'easy',
        label: 'ง่าย',
        // itemCount จำนวนสินค้าบนเรือ (ชิ้น) เพิ่มแล้วมีตัวเลือกและชุดที่ต้องเปรียบเทียบมากขึ้น
        itemCount: 4,
        // capacity ช่วงน้ำหนักที่เรือบรรทุกได้ (กก.) เพิ่มแล้วขนของได้มากขึ้น
        capacity: Object.freeze([5, 8]),
        // weight ช่วงน้ำหนักต่อชิ้น (กก.) เพิ่มแล้วใส่สินค้าได้ยากขึ้นเมื่อความจุเท่าเดิม
        weight: Object.freeze([1, 4]),
        // value ช่วงมูลค่าต่อชิ้น (เหรียญ) เพิ่มแล้วมูลค่ารวมและรางวัลที่เป็นไปได้สูงขึ้น
        value: Object.freeze([1, 5]),
        // showRemaining เปิดเพื่อแสดงน้ำหนักที่ยังรับได้ (กก.) ส่วน columns จำนวนคอลัมน์ เพิ่มแล้วแสดงหลายชิ้นต่อแถวขึ้น
        showRemaining: true,
        columns: 2
      }),
      // normal ระดับปกติ id และ label ใช้ระบุระดับกับชื่อ ส่วน itemCount และ columns คุมจำนวนชิ้นและการจัดแถว
      normal: Object.freeze({
        id: 'normal',
        label: 'ปกติ',
        itemCount: 6,
        // ช่วงความจุและน้ำหนักเป็นกิโลกรัม มูลค่าเป็นเหรียญ เพิ่ม capacity หรือปรับ weight ลงเพื่อให้จัดของลงเรือง่ายขึ้น
        capacity: Object.freeze([9, 15]),
        weight: Object.freeze([1, 8]),
        value: Object.freeze([2, 15]),
        showRemaining: true,
        columns: 3
      }),
      // hard ระดับยาก ใช้หน่วยเดียวกับระดับง่าย เพิ่มจำนวนชิ้นได้ถึง MAX_ITEM_COUNT และเปิด showRemaining เพื่อช่วยคำนวณน้ำหนัก
      hard: Object.freeze({
        id: 'hard',
        label: 'ยาก',
        itemCount: 8,
        capacity: Object.freeze([16, 30]),
        weight: Object.freeze([2, 15]),
        value: Object.freeze([5, 30]),
        showRemaining: false,
        columns: 4
      })
    }),
    // generator เงื่อนไขสุ่มโจทย์ ยิ่งจำกัดมากยิ่งอาจต้องลองหลายครั้ง
    generator: Object.freeze({
      // minOptimalItems จำนวนชิ้นขั้นต่ำในแต่ละชุดคำตอบที่ดีที่สุด เพิ่มแล้วโจทย์ที่ใช้ของน้อยชิ้นจะถูกคัดออก
      minOptimalItems: 2,
      // allowDuplicateItems เปิดเพื่อให้สุ่มสินค้าชนิดเดิมซ้ำในโจทย์เดียวกันได้
      allowDuplicateItems: false,
      // allowMultipleOptimalSets เปิดเพื่อให้หลายชุดได้มูลค่าสูงสุดเท่ากัน ปิดเพื่อบังคับคำตอบเดียว
      allowMultipleOptimalSets: true,
      // maxAttempts จำนวนครั้งสูงสุดที่ลองสร้างโจทย์ เพิ่มแล้วมีโอกาสสำเร็จมากขึ้นแต่รอนานขึ้นเมื่อเงื่อนไขยาก
      maxAttempts: 100
    }),
    // rules กติกาเลือกสินค้าและควบคุมการเล่น
    rules: Object.freeze({
      // allowUndo เปิดให้ย้อนการเลือกสินค้า
      allowUndo: true,
      // allowReset เปิดให้ล้างรายการที่เลือกแล้วเริ่มจัดใหม่
      allowReset: true,
      // allowOverweight เปิดให้เลือกและยืนยันเกินความจุ ปิดเพื่อบังคับเพดานน้ำหนัก
      allowOverweight: false,
      // minItemsToConfirm จำนวนชิ้นขั้นต่ำก่อนยืนยัน เพิ่มแล้วต้องเลือกของมากขึ้นก่อนจบ
      minItemsToConfirm: 1,
      // tapEnabled เปิดให้แตะหรือคลิกเพื่อเลือกสินค้า
      tapEnabled: true,
      // dragEnabled เปิดให้ลากสินค้า ควรเหลือวิธีเลือกรายการอย่างน้อยหนึ่งแบบ
      dragEnabled: true,
      // dragThresholdPx ระยะเคลื่อนขั้นต่ำก่อนนับว่าลาก (พิกเซล) เพิ่มแล้วแตะพลาดเป็นลากได้ยากขึ้น
      dragThresholdPx: 8
    }),
    // display คุมข้อมูลที่ผู้เล่นมองเห็น การซ่อนไม่เปลี่ยนวิธีคิดคะแนน
    display: Object.freeze({
      // showTotalValue เปิดให้เห็นมูลค่ารวมของที่เลือก (เหรียญ)
      showTotalValue: true,
      // showWeightBar เปิดให้เห็นแถบน้ำหนักเทียบความจุ
      showWeightBar: true,
      // showBestSolution เปิดให้เห็นตัวอย่างชุดที่ดีที่สุดเมื่อยังทำได้ไม่เต็ม
      showBestSolution: true,
      // showItemName เปิดให้แสดงชื่อสินค้าข้างภาพ
      showItemName: false
    }),
    // animation คุมเวลาภาพเคลื่อนไหว หน่วยมิลลิวินาที เพิ่มเวลาแล้วแต่ละช่วงนานขึ้น
    animation: Object.freeze({
      // enabled เปิดการเคลื่อนไหวเมื่ออุปกรณ์ไม่ได้ขอลดการเคลื่อนไหว
      enabled: true,
      // loadMs เวลาย้ายสินค้าขึ้นเรือ เพิ่มแล้วชิ้นของเคลื่อนช้าลง
      loadMs: 350,
      // returnMs เวลาคืนสินค้ากับช่วงเน้นตอนล้างชุด เพิ่มแล้วคืนช้าลง
      returnMs: 300,
      // bounceMs เวลาเด้งกลับเมื่อน้ำหนักเกิน เพิ่มแล้วเห็นการปฏิเสธนานขึ้น
      bounceMs: 400,
      // warnMs ช่วงเน้นคำเตือนน้ำหนัก เพิ่มแล้วเตือนนานขึ้น
      warnMs: 250,
      // เวลาเข้าเทียบและหย่อนบันไดตามลำดับ (มิลลิวินาที)
      sailInMs: 1400,
      ladderDropMs: 900,
      // เวลาดึงบันไดขึ้นก่อนเรือออก (มิลลิวินาที)
      ladderPullMs: 950,
      // sailOutMs ระยะเวลาเรือแล่นออก เพิ่มแล้วรอหน้าผลนานขึ้น
      sailOutMs: 1500,
      // countRewardMs เวลานับเหรียญถึงยอดรางวัล เพิ่มแล้วตัวเลขวิ่งช้าลง
      countRewardMs: 800,
      // maxBoatSinkRatio ระยะจมสูงสุดเทียบความสูงภาพเรือ (สัดส่วน 0–1) เพิ่มแล้วเรือจมลึกขึ้นเมื่อบรรทุกเท่าเดิม
      maxBoatSinkRatio: 0.18
    }),
    // reward คำนวณเหรียญจากมูลค่าของที่เลือก บวกโบนัสแล้วจำกัดยอด
    reward: Object.freeze({
      // valueMultiplier ตัวคูณมูลค่ารวม (ไม่มีหน่วย) เพิ่มแล้วได้เหรียญฐานมากขึ้น ระบบปัดลงก่อนบวกโบนัส
      valueMultiplier: 1,
      // maxCoins เพดานเหรียญต่อรอบหลังรวมโบนัส เพิ่มแล้วรับได้มากขึ้น ตั้ง null เพื่อไม่จำกัด
      maxCoins: null,
      // tiers เรียงเกณฑ์จากสูงลงต่ำ minRatio คือมูลค่าที่ทำได้หารด้วยมูลค่าสูงสุด (0–1) เพิ่มแล้วผ่านขั้นนั้นยากขึ้น
      // stars จำนวนดาวที่แสดง (1–3 ดวง) bonusCoins เหรียญที่เพิ่มให้ขั้นนั้น label ชื่อผลลัพธ์ เปลี่ยนแยกกันได้
      tiers: Object.freeze([
        // Perfect สำหรับผู้ที่ได้มูลค่าสูงสุด
        Object.freeze({ minRatio: 1, stars: 3, bonusCoins: 3, label: 'Perfect' }),
        // Great สำหรับผู้ที่ถึงเกณฑ์รองลงมาแต่ไม่ถึงขั้นแรก
        Object.freeze({ minRatio: 0.9, stars: 3, bonusCoins: 2, label: 'Great' }),
        // Good สำหรับผู้ที่ถึงเกณฑ์นี้แต่ไม่ถึงขั้นก่อนหน้า
        Object.freeze({ minRatio: 0.6, stars: 2, bonusCoins: 1, label: 'Good' }),
        // Keep Going เกณฑ์ล่างสุดต้องเริ่มที่ 0 เพื่อให้ครอบคลุมผลที่เหลือ
        Object.freeze({ minRatio: 0, stars: 1, bonusCoins: 0, label: 'Keep Going' })
      ])
    }),
    // map กติกาเมื่อเล่นจากแผนที่หลัก แยกจากค่าการเคลื่อนที่ใน MAP
    map: Object.freeze({
      // keepChallengeOnBack เปิดให้กลับมาเจอโจทย์เดิมของเรือลำเดิมในรอบที่ยังไม่จบ
      keepChallengeOnBack: true,
      // rewardOncePerVisit เปิดเพื่อจ่ายรางวัลได้ครั้งเดียวต่อรหัสการพบเรือ ปิดแล้วเสียการป้องกันรับรางวัลซ้ำชั้นนี้
      rewardOncePerVisit: true
    })
  });

  // Reference fixture from docs/merchant-raid.md for Phase 3–5 validation.
  // REFERENCE_FIXTURE ชุดข้อมูลอ้างอิงสำหรับทดสอบ ปรับแล้วต้องคำนวณผลคาดหมายใหม่ ไม่เปลี่ยนช่วงสุ่มของเกมจริง
  const REFERENCE_FIXTURE = Object.freeze({
    // capacity ความจุเรือทดสอบ (กก.) เพิ่มแล้วอาจมีชุดของที่ดีกว่าเดิม
    capacity: 10,
    // optimalValue มูลค่าสูงสุดที่คาดไว้ (เหรียญ) เปลี่ยนแล้วเปลี่ยนเกณฑ์ตรวจผล
    optimalValue: 25,
    // optimalTypes รายชื่อรหัสชนิดสินค้าที่คาดว่าเป็นชุดดีที่สุด เปลี่ยนเพื่อแก้ชุดคำตอบที่ใช้ตรวจ
    optimalTypes: Object.freeze(['crown', 'diamond', 'coins']),
    // items แต่ละแถวเป็นสินค้าอ้างอิงหนึ่งชิ้น id รหัสเฉพาะ type ชนิด name ชื่อแสดง art รหัสภาพ เปลี่ยนรหัสต้องให้ตรงกับรายการอ้างอิง
    // weight น้ำหนัก (กก.) เพิ่มแล้วบรรทุกยากขึ้น value มูลค่า (เหรียญ) เพิ่มแล้วชุดที่มีชิ้นนี้มีมูลค่าสูงขึ้น
    items: Object.freeze([
      Object.freeze({ id: 'fix-1', type: 'diamond', name: 'เพชร', art: 'diamond', weight: 2, value: 6 }),
      Object.freeze({ id: 'fix-2', type: 'trophy', name: 'ถ้วยทอง', art: 'trophy', weight: 4, value: 9 }),
      Object.freeze({ id: 'fix-3', type: 'crown', name: 'มงกุฎทอง', art: 'crown', weight: 6, value: 15 }),
      Object.freeze({ id: 'fix-4', type: 'chest', name: 'หีบสมบัติ', art: 'chest', weight: 5, value: 10 }),
      Object.freeze({ id: 'fix-5', type: 'vase', name: 'แจกันลายคราม', art: 'vase', weight: 3, value: 7 }),
      Object.freeze({ id: 'fix-6', type: 'coins', name: 'ถุงเงิน', art: 'coins', weight: 2, value: 4 })
    ])
  });

  function isPlainObject(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
  }

  function isFiniteInt(v) {
    return typeof v === 'number' && Number.isInteger(v) && Number.isFinite(v);
  }

  function isNonNegativeInt(v) {
    return isFiniteInt(v) && v >= 0;
  }

  function isPositiveInt(v) {
    return isFiniteInt(v) && v >= 1;
  }

  /**
   * Validate a `[min, max]` range tuple.
   * @param {unknown} range
   * @param {string} label
   * @param {{integer?:boolean,minAllowed?:number}} [options]
   * @returns {string[]}
   */
  function validateRange(range, label, options) {
    // integer เปิดเพื่อตรวจว่าปลายช่วงเป็นจำนวนเต็ม minAllowed ขอบล่างที่ยอมรับในหน่วยของค่าที่ตรวจ เพิ่มแล้วปฏิเสธค่าต่ำมากขึ้น
    const integer = options?.integer !== false;
    const minAllowed = options?.minAllowed ?? 1;
    if (!Array.isArray(range) || range.length !== 2) {
      return [label + ': must be a [min, max] pair'];
    }
    // min และ max คือขอบช่วงที่รับมาตรวจ หน่วยตามฟิลด์ต้นทาง หากขั้นต่ำสูงกว่าขั้นสูงจะไม่ผ่าน
    const [min, max] = range;
    // errors รวบรวมข้อความแจ้งค่าที่ผิดเงื่อนไข ถ้ามีรายการแสดงว่าการตรวจไม่ผ่าน
    const errors = [];
    if (typeof min !== 'number' || !Number.isFinite(min)) {
      errors.push(label + '[0]: must be a finite number');
    } else if (integer && !Number.isInteger(min)) {
      errors.push(label + '[0]: must be an integer');
    } else if (min < minAllowed) {
      errors.push(label + '[0]: must be >= ' + minAllowed);
    }
    if (typeof max !== 'number' || !Number.isFinite(max)) {
      errors.push(label + '[1]: must be a finite number');
    } else if (integer && !Number.isInteger(max)) {
      errors.push(label + '[1]: must be an integer');
    } else if (max < minAllowed) {
      errors.push(label + '[1]: must be >= ' + minAllowed);
    }
    if (errors.length === 0 && min > max) {
      errors.push(label + ': min (' + min + ') cannot exceed max (' + max + ')');
    }
    return errors;
  }

  /**
   * Validate a Merchant Raid configuration object.
   * @param {MerchantRaidConfigSchema} config
   * @returns {{ok:boolean,errors:string[]}}
   */
  function validateConfig(config) {
    // errors รวบรวมข้อความแจ้งค่าที่ผิดเงื่อนไข ถ้ามีรายการแสดงว่าการตรวจไม่ผ่าน
    const errors = [];
    if (!isPlainObject(config)) {
      return { ok: false, errors: ['config: must be an object'] };
    }

    if (!isPlainObject(config.difficulties) || Object.keys(config.difficulties).length === 0) {
      errors.push('difficulties: must be a non-empty object');
    } else {
      for (const [key, diff] of Object.entries(config.difficulties)) {
        // key รหัสระดับ diff ค่าของระดับนั้น prefix ชื่อพาธที่ใช้ชี้ฟิลด์ในข้อความแจ้งข้อผิดพลาด
        const prefix = 'difficulties.' + key;
        if (!isPlainObject(diff)) {
          errors.push(prefix + ': must be an object');
          continue;
        }
        if (!isPositiveInt(diff.itemCount) || diff.itemCount > MAX_ITEM_COUNT) {
          errors.push(prefix + '.itemCount: must be an integer between 1 and ' + MAX_ITEM_COUNT);
        }
        errors.push(...validateRange(diff.capacity, prefix + '.capacity', { integer: true, minAllowed: 1 }));
        errors.push(...validateRange(diff.weight, prefix + '.weight', { integer: true, minAllowed: 1 }));
        errors.push(...validateRange(diff.value, prefix + '.value', { integer: true, minAllowed: 1 }));
        if (typeof diff.showRemaining !== 'boolean') {
          errors.push(prefix + '.showRemaining: must be a boolean');
        }
        if (!isPositiveInt(diff.columns) || diff.columns > MAX_ITEM_COUNT) {
          errors.push(prefix + '.columns: must be an integer between 1 and ' + MAX_ITEM_COUNT);
        }
        if (
          Array.isArray(diff.capacity) &&
          Array.isArray(diff.weight) &&
          Number.isFinite(diff.capacity[0]) &&
          Number.isFinite(diff.weight[1]) &&
          diff.weight[1] > diff.capacity[0] &&
          diff.weight[0] > diff.capacity[1]
        ) {
          errors.push(prefix + ': weight range cannot fit inside capacity range');
        }
      }
    }

    if (!isPlainObject(config.generator)) {
      errors.push('generator: must be an object');
    } else {
      // g อ้างถึงเงื่อนไขสุ่มที่ตรวจอยู่ แก้ค่าเริ่มต้นใน generator ด้านบน
      const g = config.generator;
      if (!isPositiveInt(g.minOptimalItems) || g.minOptimalItems > MAX_ITEM_COUNT) {
        errors.push('generator.minOptimalItems: must be an integer between 1 and ' + MAX_ITEM_COUNT);
      }
      if (typeof g.allowDuplicateItems !== 'boolean') {
        errors.push('generator.allowDuplicateItems: must be a boolean');
      }
      if (typeof g.allowMultipleOptimalSets !== 'boolean') {
        errors.push('generator.allowMultipleOptimalSets: must be a boolean');
      }
      if (!isPositiveInt(g.maxAttempts)) {
        errors.push('generator.maxAttempts: must be a positive integer');
      }
    }

    if (!isPlainObject(config.rules)) {
      errors.push('rules: must be an object');
    } else {
      // r อ้างถึงกติกาที่รับมาตรวจ ส่วน flag ในแต่ละกลุ่มคือชื่อสวิตช์ที่ต้องเป็น true หรือ false
      const r = config.rules;
      for (const flag of ['allowUndo', 'allowReset', 'allowOverweight', 'tapEnabled', 'dragEnabled']) {
        if (typeof r[flag] !== 'boolean') {
          errors.push('rules.' + flag + ': must be a boolean');
        }
      }
      if (!isPositiveInt(r.minItemsToConfirm) || r.minItemsToConfirm > MAX_ITEM_COUNT) {
        errors.push('rules.minItemsToConfirm: must be an integer between 1 and ' + MAX_ITEM_COUNT);
      }
      if (typeof r.dragThresholdPx !== 'number' || !Number.isFinite(r.dragThresholdPx) || r.dragThresholdPx < 0) {
        errors.push('rules.dragThresholdPx: must be a non-negative finite number');
      }
    }

    if (!isPlainObject(config.display)) {
      errors.push('display: must be an object');
    } else {
      for (const flag of ['showTotalValue', 'showWeightBar', 'showBestSolution', 'showItemName']) {
        if (typeof config.display[flag] !== 'boolean') {
          errors.push('display.' + flag + ': must be a boolean');
        }
      }
    }

    if (!isPlainObject(config.animation)) {
      errors.push('animation: must be an object');
    } else {
      // a อ้างถึงเวลาภาพเคลื่อนไหวและสัดส่วนเรือจมที่ต้องผ่านการตรวจ
      const a = config.animation;
      if (typeof a.enabled !== 'boolean') {
        errors.push('animation.enabled: must be a boolean');
      }
      for (const key of ['loadMs', 'returnMs', 'bounceMs', 'warnMs', 'sailInMs', 'ladderDropMs', 'ladderPullMs', 'sailOutMs', 'countRewardMs']) {
        if (!isNonNegativeInt(a[key])) {
          errors.push('animation.' + key + ': must be a non-negative integer');
        }
      }
      if (
        typeof a.maxBoatSinkRatio !== 'number' ||
        !Number.isFinite(a.maxBoatSinkRatio) ||
        a.maxBoatSinkRatio < 0 ||
        a.maxBoatSinkRatio > 1
      ) {
        errors.push('animation.maxBoatSinkRatio: must be between 0 and 1');
      }
    }

    if (!isPlainObject(config.reward)) {
      errors.push('reward: must be an object');
    } else {
      // rw อ้างถึงกติกาให้เหรียญและตารางรางวัลที่ตรวจอยู่
      const rw = config.reward;
      if (typeof rw.valueMultiplier !== 'number' || !Number.isFinite(rw.valueMultiplier) || rw.valueMultiplier <= 0) {
        errors.push('reward.valueMultiplier: must be a positive finite number');
      }
      if (rw.maxCoins !== null && !isPositiveInt(rw.maxCoins)) {
        errors.push('reward.maxCoins: must be null or a positive integer');
      }
      if (!Array.isArray(rw.tiers) || rw.tiers.length === 0) {
        errors.push('reward.tiers: must be a non-empty array');
      } else {
        let prevRatio = Infinity;
        rw.tiers.forEach((tier, i) => {
          // p ระบุลำดับแถวรางวัลที่ผิดในข้อความแจ้งเตือน ดัชนีเริ่มที่ 0
          const p = 'reward.tiers[' + i + ']';
          if (!isPlainObject(tier)) {
            errors.push(p + ': must be an object');
            return;
          }
          if (typeof tier.minRatio !== 'number' || !Number.isFinite(tier.minRatio) || tier.minRatio < 0 || tier.minRatio > 1) {
            errors.push(p + '.minRatio: must be between 0 and 1');
          } else if (tier.minRatio > prevRatio) {
            errors.push(p + '.minRatio: must be ordered from high to low');
          } else {
            prevRatio = tier.minRatio;
          }
          if (!isPositiveInt(tier.stars) || tier.stars > 3) {
            errors.push(p + '.stars: must be an integer between 1 and 3');
          }
          if (!isNonNegativeInt(tier.bonusCoins)) {
            errors.push(p + '.bonusCoins: must be a non-negative integer');
          }
        });
        // lastTier แถวรางวัลสุดท้าย ใช้ตรวจว่าเกณฑ์ครอบคลุมผู้เล่นที่ได้สัดส่วนเป็นศูนย์
        const lastTier = rw.tiers[rw.tiers.length - 1];
        if (isPlainObject(lastTier) && lastTier.minRatio !== 0) {
          errors.push('reward.tiers: last tier must have minRatio 0 as fallback');
        }
      }
    }

    if (!isPlainObject(config.map)) {
      errors.push('map: must be an object');
    } else {
      for (const flag of ['keepChallengeOnBack', 'rewardOncePerVisit']) {
        if (typeof config.map[flag] !== 'boolean') {
          errors.push('map.' + flag + ': must be a boolean');
        }
      }
    }

    return { ok: errors.length === 0, errors };
  }

  /**
   * Throw an Error listing all config validation failures.
   * @param {MerchantRaidConfigSchema} config
   * @returns {MerchantRaidConfigSchema}
   */
  function assertValidConfig(config) {
    // result ผลตรวจพร้อมข้อความอธิบาย ถ้าไม่ผ่านจะหยุดและรายงานข้อผิดพลาด
    const result = validateConfig(config);
    if (!result.ok) {
      throw new Error('Invalid Merchant Raid config:\n- ' + result.errors.join('\n- '));
    }
    return config;
  }

  /**
   * Lookup a difficulty entry by key.
   * @param {string} difficulty
   * @param {MerchantRaidConfigSchema} [config]
   * @returns {DifficultyConfig}
   */
  function getDifficultyConfig(difficulty, config) {
    // cfg ใช้ค่าที่ส่งเข้ามาก่อนค่าเริ่มต้น entry เลือกแถวตามรหัสระดับ ถ้าไม่มีรหัสนั้นจะเกิดข้อผิดพลาด
    const cfg = config || DEFAULT_CONFIG;
    const entry = cfg?.difficulties?.[difficulty];
    if (!entry) {
      throw new Error('Unknown Merchant Raid difficulty: ' + difficulty);
    }
    return entry;
  }

  return Object.freeze({
    MAX_ITEM_COUNT,
    CHASE: Object.freeze({
      // levels ชื่อปุ่มและรหัสชุดสุ่ม (ไม่มีหน่วย) สุ่มวนจนหมดเวลา เพิ่มรหัสใดแล้วจะพบทิศนั้นบ่อยขึ้นในชุด
      // L/R ซ้าย/ขวา H หลบหินตามฝั่งที่สุ่ม F ตรง D เฉียง S/T จำสอง/สามทิศ (รหัสไม่มีหน่วย) เปลี่ยนรหัสเพื่อเปลี่ยนชนิดโจทย์
      levels: [
        ['ง่าย', 'LRH'], // ฝึกซ้ายขวา 3 รอบ
        ['ปกติ', 'LRRHF'], // เพิ่มตรง 5 รอบ
        ['ยาก', 'LRLHFS'], // เพิ่มคำสั่งคู่ 6 รอบ
        ['ท้าทาย', 'LRLHHFDT'] // เพิ่มเฉียงและคำสั่งสามทิศ 8 รอบ
      ],
      // seconds เวลาต่อเกม (วินาที) เพิ่มแล้วเล่นได้นานขึ้น goal จำนวนครั้งที่ต้องตอบถูก (ครั้ง) เพิ่มแล้วต้องตอบถูกมากขึ้น ตอบผิดไม่ลดความคืบหน้า
      seconds: 50, goal: 6,
      // sandMs เวลาติดทรายและสั่น (มิลลิวินาที) เพิ่มแล้วติดนานขึ้น
      sandMs: 1000,
      // keyScale ตัวคูณขนาดปุ่ม (ไม่มีหน่วย) เพิ่มแล้วปุ่มใหญ่ขึ้นจนถึงขอบพื้นที่ว่าง
      keyScale: 1.5,
      // closeGap ระยะประชิด (แต้มที่ยังขาด) เพิ่มแล้วหินหายเร็วขึ้น
      closeGap: 2,
      // turnMs เวลาต่อช่วงการเคลื่อนที่ของเรือแต่ละลำ (มิลลิวินาที) เพิ่มแล้วเรือสินค้าหนีและเรือโจรสลัดตามต่อนานขึ้น
      turnMs: 1500,
      // swayMs เวลาส่ายจากฝั่งหนึ่งไปอีกฝั่ง (มิลลิวินาที) ลดแล้วเรือสินค้าส่ายเร็วขึ้น
      swayMs: 2400,
      // stride ระยะเลี้ยว และ lead ระยะเยื้องหลังกล้องตามทัน (% ความกว้างฉาก) เพิ่มแล้วเรือเลี้ยวกว้างหรืออยู่เยื้องกลางมากขึ้น
      stride: 18, lead: 6,
      // alongsideMs ระยะเวลาเคลื่อนจากตีคู่จนกราบเรือซ้อนกันครึ่งลำ (มิลลิวินาที) เพิ่มแล้วเทียบเรือช้าลง
      alongsideMs: 1650,
      // dockMs เวลาแสดงผลเมื่อแพ้ก่อนกลับเมนู (มิลลิวินาที) เพิ่มแล้วอ่านผลได้นานขึ้น
      dockMs: 3400,
      // จำนวนครั้งที่ผิดในทิศปัจจุบัน เพิ่มแล้วปุ่มกระดิก (wiggle) หรือมือชี้ (point) ช้าลง
      wiggle: 2, point: 3,
      // horizon ค่ามุมมอง 3rd-person และเส้นขอบฟ้าโค้งโลก (รวมจุดเดียวใช้คำนวณใน chase.js และส่งต่อ CSS)
      horizon: Object.freeze({
        // startPct และ endPct ระดับขอบฟ้าเริ่มและจบ (% จากบนจอ) เพิ่มค่าใดแล้วขอบฟ้าช่วงนั้นต่ำลง
        startPct: 29, endPct: 36,
        // playerPct ระดับเรือเรา และ dockedPct ระดับตอนเทียบ (% จากบนกรอบเดินเรือ) เพิ่มแล้วต่ำลง
        playerPct: 76, dockedPct: 56,
        // pirateScale ตัวคูณขนาดเรือเดิม startScale ขนาดเริ่มเทียบฐาน finalRatio ขนาดสุดท้ายเทียบเรือเรา ไม่มีหน่วย เพิ่มแล้วลำที่เกี่ยวข้องใหญ่ขึ้น
        pirateScale: 2.5, startScale: 0.495, finalRatio: 0.9,
        // originalScale ตัวคูณเรือโจรสลัดเดิม (ไม่มีหน่วย) เพิ่มแล้วเรือทั้งสองลำตอนท้ายใหญ่ขึ้น
        originalScale: 1.06,
        // waterRatio สัดส่วนระยะผิวน้ำที่เหลือ hullClip สัดส่วนท้องเรือที่ซ่อนตอนเริ่ม (ไม่มีหน่วย) เพิ่มแล้วห่างขึ้นหรือซ่อนมากขึ้นตามลำดับ
        waterRatio: 0.2, hullClip: 0.2592,
        // shipMaxW เพดานฐานกว้าง (พิกเซล) shipWRatio/shipHRatio สัดส่วนกรอบกว้าง/สูง (ไม่มีหน่วย) เพิ่มแล้วเรือใหญ่ขึ้น
        shipMaxW: 146, shipWRatio: 0.26, shipHRatio: 0.30,
        // อัตราสูงต่อกว้าง SVG เรือสินค้าและโจรสลัด (ไม่มีหน่วย) เพิ่มแล้วยกจุดกลางภาพสูงขึ้นจากแนวน้ำ
        shipAspect: 234 / 290, pirateAspect: 258 / 290,
        // shipPivotY ตำแหน่งแนวน้ำจากบนภาพ (สัดส่วนไม่มีหน่วย) เพิ่มแล้วแนวน้ำต่ำลงในภาพ
        shipPivotY: 0.88
      })
    }),
    // เวลาแสดงหน้าเตรียมเรือขั้นต่ำ (มิลลิวินาที)
    loadingMinMs: 500,
    // PULSE จำกัดเวลาที่เน้นชิ้นสินค้าหลังเคลื่อนถึงปลายทาง (มิลลิวินาที) loadMaxMs เมื่อขึ้นเรือ returnMaxMs เมื่อส่งคืน เพิ่มแล้วเน้นได้นานขึ้น
    PULSE:Object.freeze({loadMaxMs:220,returnMaxMs:200}),
    // MAP การเคลื่อนที่และการติดต่อเรือสินค้าบนแผนที่ ระยะเป็นหน่วยแผนที่ เวลาเป็นมิลลิวินาที
    MAP:Object.freeze({
      // speed ความเร็วปกติ (หน่วยแผนที่/วินาที) เพิ่มแล้วเรือแล่นเร็วขึ้น
      // respawnMin เวลารอขั้นต่ำก่อนเกิดใหม่ respawnSpan ช่วงสุ่มบวกเพิ่ม เพิ่มแล้วอาจรอนานขึ้น
      speed:110,respawnMin:5000,respawnSpan:5000,
      // raidRadius ระยะเริ่มปล้น เพิ่มแล้วเข้าได้จากไกลขึ้น handshakeMs เพิ่มเวลารอการตอบจากแผนที่ retryMs เพิ่มช่วงรอก่อนลองวางเรือใหม่
      // singleShipChance โอกาสสุ่มเรือหนึ่งลำ (0–1) เพิ่มแล้วพบสองลำน้อยลง
      // hintSize เส้นผ่านศูนย์กลางปุ่มปล้น (พิกเซล) เพิ่มแล้วปุ่มใหญ่ขึ้นและเว้นขอบมากขึ้น
      hintSize:104.832,
      // fleeMessage ข้อความเสียงเมื่อกลับแผนที่ (ไม่มีหน่วย) เปลี่ยนข้อความเพื่อเปลี่ยนคำพูด
      fleeMessage:'เรือสินค้าหนีไปหมดแล้ว ไปตามหาสมบัติกันต่อเถอะ',
      // fleeMultiplier ตัวคูณความเร็วปกติของทุกลำเมื่อจบรอบ (ไม่มีหน่วย) เพิ่มแล้วหนีเร็วขึ้น ลดแล้วหนีช้าลง
      raidRadius:170,handshakeMs:4000,retryMs:500,singleShipChance:.5,fleeMultiplier:3
    }),
    DEFAULT_CONFIG,
    REFERENCE_FIXTURE,
    validateRange,
    validateConfig,
    assertValidConfig,
    getDifficultyConfig
  });
});
