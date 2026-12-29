// Merchant Raid — Phase 5A game controller (UMD, browser + Node testable, no DOM/save/currency side effects).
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
  const genApi = isNode
    ? require('./generator.js')
    : typeof MerchantRaidGenerator !== 'undefined'
      ? MerchantRaidGenerator
      : root && root.MerchantRaidGenerator;
  const defaultRng =
    typeof GameRandom !== 'undefined'
      ? GameRandom
      : root && root.GameRandom
        ? root.GameRandom
        : null;

  const api = factory(cfgApi, itemsApi, engineApi, genApi, defaultRng);
  if (isNode) {
    module.exports = api;
  }
  if (root) {
    root.MerchantRaidController = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (configApi, itemsApi, engineApi, generatorApi, defaultRng) {
  'use strict';

  const ITEMS_TO_DIFFICULTY = Object.freeze({
    4: 'easy',
    6: 'normal',
    8: 'hard'
  });

  /**
   * Parse URL query params to choose fixture vs generated difficulty without mutating global RNG.
   * @param {string} search
   */
  function resolveLaunchOptions(search) {
    const params = new URLSearchParams(search || '');
    if (params.get('fixture') === '1') {
      return { mode: 'fixture', difficulty: 'normal' };
    }
    const reqDiff = params.get('difficulty');
    if (reqDiff && configApi.DEFAULT_CONFIG.difficulties[reqDiff]) {
      return { mode: 'random', difficulty: reqDiff };
    }
    const reqItems = Number(params.get('items'));
    if (ITEMS_TO_DIFFICULTY[reqItems]) {
      return { mode: 'random', difficulty: ITEMS_TO_DIFFICULTY[reqItems] };
    }
    // Default for Advanced (?advanced=1&miniGames=1) and standalone: random normal (6 items)
    return { mode: 'random', difficulty: 'normal' };
  }

  function buildChallenge(options) {
    const opts = options || {};
    const config = opts.config || configApi.DEFAULT_CONFIG;
    const catalog = opts.catalog || itemsApi.DEFAULT_ITEMS;
    if (opts.challenge) {
      return opts.challenge;
    }
    if (opts.mode === 'fixture') {
      const fx = configApi.REFERENCE_FIXTURE;
      return {
        difficulty: 'normal',
        capacity: fx.capacity,
        items: fx.items.map(item => ({ ...item }))
      };
    }
    const difficulty = opts.difficulty || 'normal';
    const rng = opts.rng || defaultRng || { integer: n => Math.floor(Math.random() * n) };
    return generatorApi.generateChallenge({ difficulty, config, catalog, rng });
  }

  function createController(options) {
    const opts = options || {};
    const config = opts.config || configApi.DEFAULT_CONFIG;
    const session = opts.session || null;
    const mode = opts.mode || (session?.mode) || (opts.challenge ? 'custom' : 'random');
    const challenge = buildChallenge({
      ...opts,
      challenge: opts.challenge || (session && session.challenge) || null
    });
    const difficultyConfig = configApi.getDifficultyConfig(challenge.difficulty || 'normal', config);

    let state = engineApi.createState(
      session?.visitId ? { ...challenge, visitId: session.visitId } : challenge,
      config
    );
    let feedback = { kind: 'info', text: '' };
    let lastEvent = null;
    let claimStatus = session ? 'pending' : 'test';
    let claimError = null;
    let claimPending = false;
    let completed = false;
    const listeners = new Set();

    function snapshot() {
      const totals = engineApi.getTotals(state.items, state.selectedIds, state.capacity);
      const confirmCheck = engineApi.canConfirm(state, config);
      return {
        mode,
        session,
        claimStatus,
        claimError,
        claimPending,
        completed,
        state,
        totals,
        confirmCheck,
        feedback,
        lastEvent,
        difficultyConfig,
        config
      };
    }

    function emit() {
      const snap = snapshot();
      for (const fn of listeners) fn(snap);
    }

    function dispatch(action) {
      if (!action || typeof action !== 'object') return { ok: false, reason: 'invalid_action' };

      if (action.type === 'select') {
        const res = engineApi.selectItem(state, action.itemId, config);
        if (res.ok) {
          state = res.state;
          lastEvent = { type: 'load', itemId: action.itemId, isFull: !!res.totals.isFull, via: action.via || 'tap' };
          feedback = res.totals.isFull
            ? { kind: 'full', text: 'เต็มพอดี ' + res.totals.totalWeight + ' / ' + state.capacity + ' กก.!' }
            : { kind: 'ok', text: '' };
        } else if (res.reason === 'overweight') {
          lastEvent = { type: 'overweight', itemId: action.itemId };
          feedback = {
            kind: 'error',
            text: 'เกิน ' + res.overWeight + ' กก.'
          };
        } else if (res.reason === 'already_selected') {
          lastEvent = null;
          feedback = { kind: 'info', text: 'สินค้านี้อยู่บนเรือแล้ว' };
        } else {
          lastEvent = null;
        }
        emit();
        return res;
      }

      if (action.type === 'remove') {
        const res = engineApi.removeItem(state, action.itemId, config);
        if (res.ok) {
          state = res.state;
          lastEvent = { type: 'return', itemId: action.itemId, via: action.via || 'tap' };
          feedback = { kind: 'ok', text: '' };
        } else {
          lastEvent = null;
        }
        emit();
        return res;
      }

      if (action.type === 'toggle') {
        return dispatch({
          type: state.selectedIds.includes(action.itemId) ? 'remove' : 'select',
          itemId: action.itemId
        });
      }

      if (action.type === 'reset') {
        const res = engineApi.resetSelection(state, config);
        if (res.ok) {
          state = res.state;
          lastEvent = { type: 'reset' };
          feedback = { kind: 'info', text: 'คืนสินค้าทั้งหมดแล้ว' };
        } else {
          lastEvent = null;
        }
        emit();
        return res;
      }

      if (action.type === 'openConfirm') {
        const check = engineApi.canConfirm(state, config);
        if (!check.ok) {
          lastEvent = { type: 'warn' };
          feedback = {
            kind: 'error',
            text: check.reason === 'empty' ? 'กรุณาเลือกสินค้าอย่างน้อย 1 ชิ้นก่อนออกเรือ' : 'ยังไม่พร้อมออกเรือ'
          };
          emit();
          return { ok: false, reason: check.reason };
        }
        lastEvent = null;
        state = Object.freeze({ ...state, phase: 'confirming' });
        feedback = { kind: 'info', text: '' };
        emit();
        return { ok: true, reason: null, state };
      }

      if (action.type === 'cancelConfirm') {
        if (claimPending) return { ok: false, reason: 'claim_in_flight' };
        if (state.phase !== 'confirming') return { ok: false, reason: 'not_confirming' };
        lastEvent = null;
        claimError = null;
        state = Object.freeze({ ...state, phase: 'playing' });
        feedback = { kind: 'info', text: '' };
        emit();
        return { ok: true, reason: null, state };
      }

      if (action.type === 'startSail') {
        if (claimPending) return { ok: false, reason: 'claim_in_flight' };
        if (state.phase !== 'confirming' || completed) return { ok: false, reason: 'not_confirming' };
        lastEvent = { type: 'sailStart' };
        claimError = null;
        state = Object.freeze({ ...state, phase: 'sailing' });
        feedback = { kind: 'ok', text: 'กำลังออกเรือ...' };
        emit();
        return { ok: true, reason: null, state };
      }

      if (action.type === 'finishSail' || action.type === 'confirmSail') {
        if (claimPending) return { ok: false, reason: 'claim_in_flight', state };
        if (state.phase === 'result' || completed) {
          return { ok: false, reason: 'already_finished', state, result: state.result };
        }
        if (state.phase !== 'confirming' && state.phase !== 'sailing') {
          return { ok: false, reason: 'not_confirming' };
        }
        const totals = engineApi.getTotals(state.items, state.selectedIds, state.capacity);

        // Phase 8: When hosted inside map with raidSession.claim, parent validates & commits reward.
        if (session && typeof session.claim === 'function') {
          const applyClaimResult = claimRes => {
            claimPending = false;
            if (!claimRes || !claimRes.ok || !claimRes.result) {
              claimStatus = 'failed';
              claimError = claimRes?.message || 'บันทึกเหรียญไม่สำเร็จ ลองกดยืนยันอีกครั้งได้';
              lastEvent = { type: 'sailReset' };
              state = Object.freeze({ ...state, phase: 'confirming', result: null });
              feedback = { kind: 'error', text: claimError };
              emit();
              return { ok: false, reason: claimRes?.reason || 'claim_failed', message: claimError, state };
            }
            claimStatus = claimRes.saved ? 'paid' : 'demo';
            claimError = null;
            completed = true;
            lastEvent = { type: 'sailEnd' };
            state = Object.freeze({ ...state, phase: 'result', result: claimRes.result });
            feedback = {
              kind: 'ok',
              text: claimRes.saved
                ? 'ได้รับ ' + claimRes.result.totalValue + ' เหรียญเงิน ' + claimRes.result.coinsEarned + ' Coin และอาหาร ' + claimRes.result.foodEarned + ' หน่วย'
                : 'สรุปเดโม: ' + totals.totalWeight + '/' + state.capacity + ' กก. · ' + totals.totalValue + ' เหรียญเงิน'
            };
            emit();
            return { ok: true, reason: null, saved: !!claimRes.saved, state, result: claimRes.result };
          };

          let claimRes = null;
          try {
            claimRes = session.claim({
              visitId: session.visitId,
              selectedIds: state.selectedIds.slice()
            });
          } catch {
            return applyClaimResult({ ok: false, reason: 'save_failed', message: 'บันทึกเหรียญไม่สำเร็จ ลองกดยืนยันอีกครั้งได้' });
          }
          if (claimRes && typeof claimRes.then === 'function') {
            claimPending = true;
            emit();
            claimRes.then(applyClaimResult, () => {
              applyClaimResult({ ok: false, reason: 'save_failed', message: 'บันทึกเหรียญไม่สำเร็จ ลองกดยืนยันอีกครั้งได้' });
            });
            return { ok: true, pending: true, state };
          }
          return applyClaimResult(claimRes);
        }

        // Detached / Advanced / standalone test mode: never pay real coins or save.
        const rng = opts.rng || defaultRng;
        const evalResult = engineApi.evaluate(state, config, rng?.next ? rng.next() : Math.random());
        claimStatus = 'test';
        lastEvent = { type: 'sailEnd' };
        state = Object.freeze({ ...state, phase: 'result', result: evalResult });
        feedback = {
          kind: 'ok',
          text: 'สรุปทดสอบ: ' + totals.totalWeight + '/' + state.capacity + ' กก. · ' + totals.totalValue + ' เหรียญเงิน'
        };
        emit();
        return { ok: true, reason: null, state, result: evalResult };
      }

      if (action.type === 'closeResult') {
        if (completed) return { ok: false, reason: 'already_completed', state };
        if (state.phase !== 'result' && state.phase !== 'sailing') return { ok: false, reason: 'not_result' };
        lastEvent = { type: 'sailReset' };
        state = Object.freeze({ ...state, phase: 'playing', result: null });
        feedback = { kind: 'info', text: 'โหมดทดสอบ: ยังไม่ได้จ่ายเงินจริง' };
        emit();
        return { ok: true, reason: null, state };
      }

      return { ok: false, reason: 'unknown_action' };
    }

    function subscribe(listener) {
      listeners.add(listener);
      listener(snapshot());
      return () => listeners.delete(listener);
    }

    function destroy() {
      listeners.clear();
    }

    return Object.freeze({
      getSnapshot: snapshot,
      getState: () => state,
      dispatch,
      select: (itemId, meta) => dispatch({ type: 'select', itemId, via: meta?.via || 'tap' }),
      remove: (itemId, meta) => dispatch({ type: 'remove', itemId, via: meta?.via || 'tap' }),
      toggle: itemId => dispatch({ type: 'toggle', itemId }),
      reset: () => dispatch({ type: 'reset' }),
      openConfirm: () => dispatch({ type: 'openConfirm' }),
      cancelConfirm: () => dispatch({ type: 'cancelConfirm' }),
      startSail: () => dispatch({ type: 'startSail' }),
      finishSail: () => dispatch({ type: 'finishSail' }),
      confirmSail: () => dispatch({ type: 'confirmSail' }),
      closeResult: () => dispatch({ type: 'closeResult' }),
      subscribe,
      destroy
    });
  }

  return Object.freeze({
    ITEMS_TO_DIFFICULTY,
    resolveLaunchOptions,
    createController
  });
});
