// Merchant Raid — Phase 6 motion & reused GameSound coordinator (UMD, browser + Node testable).
(function (root, factory) {
  const config = typeof module !== 'undefined' && module.exports
    ? require('./config.js') : root.MerchantRaidConfig;
  const api = factory(config);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.MerchantRaidAnimation = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (config) {
  'use strict';

  /**
   * Resolve shared GameSound from iframe bridge (`frameElement.raidSound`) first
   * to avoid creating a duplicate AudioContext; falls back to local lexical `GameSound`.
   */
  function resolveSound(win) {
    try {
      if (win && win.frameElement && win.frameElement.raidSound) {
        return { sound: win.frameElement.raidSound, source: 'frame' };
      }
    } catch {
      // Cross-origin or sandboxed frameElement access denied — fall back locally.
    }
    if (typeof GameSound !== 'undefined') {
      return { sound: GameSound, source: 'local' };
    }
    if (win && win.GameSound) {
      return { sound: win.GameSound, source: 'window' };
    }
    return { sound: null, source: 'none' };
  }

  function detectReducedMotion(win) {
    try {
      return !!(win && typeof win.matchMedia === 'function' && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch {
      return false;
    }
  }

  /**
   * Create an animation & SFX controller bound to a single Merchant Raid screen instance.
   * Keeps boat sink, wave bob, sail-out, flight ghost, and item bounce transforms cleanly separated.
   */
  function createAnimator(options) {
    const opts = options || {};
    const defaults = config.DEFAULT_CONFIG.animation;
    const animCfg = opts.config || defaults;
    const win = opts.win || (typeof window !== 'undefined' ? window : null);
    const doc = opts.doc || (typeof document !== 'undefined' ? document : null);
    const cargoApi = opts.cargoApi || null;
    const soundInfo = opts.sound !== undefined
      ? { sound: opts.sound, source: opts.soundSource || 'injected' }
      : resolveSound(win);
    const sound = soundInfo.sound;
    const isSharedParentSound = soundInfo.source === 'frame';
    const elements = opts.elements || {};
    const reducedMotion = opts.reducedMotion !== undefined
      ? !!opts.reducedMotion
      : detectReducedMotion(win);
    const motionEnabled = !!animCfg.enabled && !reducedMotion;

    const timers = new Set();
    const activeFlights = new Set();
    const flightTargets = new Set();
    const rafIds = new Set();
    const activeCountUps = new Set();
    let startedWake = false;
    let arriving = false;
    let sailingActive = false;
    let pendingSailDone = null;
    let destroyed = false;
    let muted = !!opts.muted;

    function isAudioBlocked() {
      if (destroyed || muted) return true;
      if (doc && doc.hidden) return true;
      if (!sound) return true;
      if (sound.muted === true || sound.enabled === false) return true;
      if (win && win.muted === true) return true;
      return false;
    }

    function playSfx(name) {
      if (isAudioBlocked()) return false;
      try {
        if (name === 'load' && typeof sound.coin === 'function') {
          sound.coin();
          return true;
        }
        if ((name === 'return' || name === 'splash') && typeof sound.hookSplash === 'function') {
          sound.hookSplash();
          return true;
        }
        if (name === 'full' && typeof sound.answer === 'function') {
          sound.answer(true,true);
          return true;
        }
        if (name === 'warn' && typeof sound.answer === 'function') {
          sound.answer(false,true);
          return true;
        }
        if (name === 'tick' && typeof sound.coinTick === 'function') {
          sound.coinTick();
          return true;
        }
        if (name === 'reward' && typeof sound.coin === 'function') {
          sound.coin();
          return true;
        }
      } catch {
        return false;
      }
      return false;
    }

    function setWake(active) {
      // Never toggle parent map's wake loop when sharing GameSound via frameElement.raidSound.
      if (isSharedParentSound) {
        if (active) playSfx('splash');
        return;
      }
      if (!sound || typeof sound.sail !== 'function') return;
      if (active) {
        if (isAudioBlocked()) return;
        try {
          sound.sail(true);
          startedWake = true;
        } catch {}
      } else if (startedWake) {
        startedWake = false;
        try {
          sound.sail(false);
        } catch {}
      }
    }

    function schedule(ms, fn) {
      const id = setTimeout(() => {
        timers.delete(id);
        if (!destroyed) fn();
      }, Math.max(0, ms));
      timers.add(id);
      return id;
    }

    function clearTimers() {
      for (const id of timers) clearTimeout(id);
      timers.clear();
      if (win && typeof win.cancelAnimationFrame === 'function') {
        for (const rid of rafIds) win.cancelAnimationFrame(rid);
      }
      rafIds.clear();
    }

    /**
     * Animate a numeric reward counter from 0 -> target over config.animation.countRewardMs.
     * Immediately writes final value when motion is disabled or reduced-motion is preferred.
     */
    function playCountUp(targetValue, onTick, durationOverride) {
      const target = Math.max(0, Math.round(Number(targetValue) || 0));
      const ms = durationOverride !== undefined ? durationOverride : (animCfg.countRewardMs || 0);
      if (typeof onTick !== 'function') return () => {};
      if (!motionEnabled || ms <= 0 || target === 0 || !win || typeof win.requestAnimationFrame !== 'function') {
        onTick(target);
        if (target > 0) playSfx('reward');
        return () => {};
      }
      const startTime = typeof performance !== 'undefined' && typeof performance.now === 'function'
        ? performance.now()
        : Date.now();
      let active = true;
      let currentRaf = null;
      let lastVal = 0;
      let lastTickAt = -Infinity;
      const entry = {
        flush() {
          if (!active) return;
          active = false;
          activeCountUps.delete(entry);
          if (currentRaf !== null && win && typeof win.cancelAnimationFrame === 'function') {
            win.cancelAnimationFrame(currentRaf);
            rafIds.delete(currentRaf);
            currentRaf = null;
          }
          onTick(target);
          if (target > 0) playSfx('reward');
        },
        stop() {
          if (!active) return;
          active = false;
          activeCountUps.delete(entry);
          if (currentRaf !== null && win && typeof win.cancelAnimationFrame === 'function') {
            win.cancelAnimationFrame(currentRaf);
            rafIds.delete(currentRaf);
            currentRaf = null;
          }
        }
      };
      activeCountUps.add(entry);
      function step(now) {
        if (!active || destroyed) return;
        rafIds.delete(currentRaf);
        const t = typeof now === 'number' ? now : Date.now();
        const progress = Math.min(1, Math.max(0, (t - startTime) / ms));
        const eased = 1 - Math.pow(1 - progress, 3);
        const val = progress >= 1 ? target : Math.round(target * eased);
        onTick(val);
        if (val !== lastVal) {
          lastVal = val;
          if (val < target && t - lastTickAt >= (animCfg.countTickMinMs ?? 90)) {
            lastTickAt = t;
            playSfx('tick');
          }
        }
        if (progress < 1) {
          currentRaf = win.requestAnimationFrame(step);
          rafIds.add(currentRaf);
        } else {
          active = false;
          activeCountUps.delete(entry);
          playSfx('reward');
        }
      }
      onTick(0);
      currentRaf = win.requestAnimationFrame(step);
      rafIds.add(currentRaf);
      return () => entry.stop();
    }

    function clearFlights() {
      for (const node of activeFlights) {
        try { node.remove?.(); } catch {}
      }
      activeFlights.clear();
      for (const el of flightTargets) {
        el?.classList?.remove('isFlyingIn');
      }
      flightTargets.clear();
    }

    function pulseClass(el, cls, ms) {
      if (!el || !el.classList || !motionEnabled || ms <= 0) return;
      el.classList.remove(cls);
      try { void el.offsetWidth; } catch {}
      el.classList.add(cls);
      schedule(ms, () => el.classList.remove(cls));
    }

    function setBoatSink(totalWeight, capacity) {
      const sinkEl = elements.boatSinkEl;
      if (!sinkEl || !sinkEl.style) return;
      const ratio = capacity > 0 ? Math.max(0, Math.min(1, totalWeight / capacity)) : 0;
      const maxRatio = typeof animCfg.maxBoatSinkRatio === 'number' ? animCfg.maxBoatSinkRatio : defaults.maxBoatSinkRatio;
      const pct = (ratio * maxRatio * 100).toFixed(2);
      elements.ladderEl?.style.setProperty('--sink', motionEnabled ? pct + '%' : '0%');
      sinkEl.style.transform = motionEnabled
        ? 'translateY(' + pct + '%)'
        : 'translateY(0%)';
      sinkEl.dataset && (sinkEl.dataset.sinkRatio = String(Number((ratio * maxRatio).toFixed(4))));
    }

    /**
     * Animate a lightweight flying cargo SVG (<use href="#cargo-item-*">) between source & target rects.
     * Gracefully no-ops in headless Node or when motion is disabled.
     */
    function playFlight(fromEl, toEl, art, durationMs, onArrive) {
      if (!motionEnabled || !durationMs || durationMs <= 0 || !doc?.body) return false;
      if (!fromEl || !toEl || typeof fromEl.getBoundingClientRect !== 'function' || typeof toEl.getBoundingClientRect !== 'function') {
        return false;
      }
      if (!cargoApi || typeof cargoApi.useMarkup !== 'function' || !art) return false;
      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();
      if (!fromRect || !toRect || (fromRect.width === 0 && fromRect.height === 0)) return false;

      // Hide destination visual contents until flight lands (keep button layout & clickability).
      toEl.classList?.add('isFlyingIn');
      flightTargets.add(toEl);

      const startX = fromRect.left + fromRect.width / 2;
      const startY = fromRect.top + fromRect.height / 2;
      const endX = toRect.left + toRect.width / 2;
      const endY = toRect.top + toRect.height / 2;

      const ghost = doc.createElement('div');
      ghost.className = 'mrFlyGhost';
      ghost.setAttribute('aria-hidden', 'true');
      const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.innerHTML = cargoApi.useMarkup(art);
      ghost.append(svg);
      ghost.style.transform = 'translate3d(' + startX + 'px,' + startY + 'px,0) translate(-50%,-50%) scale(1)';
      ghost.style.transition = 'transform ' + durationMs + 'ms cubic-bezier(0.22, 0.85, 0.34, 1), opacity ' + durationMs + 'ms ease-in';
      doc.body.append(ghost);
      activeFlights.add(ghost);

      const startMove = () => {
        if (!activeFlights.has(ghost)) return;
        ghost.style.transform = 'translate3d(' + endX + 'px,' + endY + 'px,0) translate(-50%,-50%) scale(0.86)';
        ghost.style.opacity = '0.9';
      };
      if (win && typeof win.requestAnimationFrame === 'function') {
        win.requestAnimationFrame(() => win.requestAnimationFrame(startMove));
      } else {
        schedule(16, startMove);
      }
      schedule(durationMs + 20, () => {
        activeFlights.delete(ghost);
        try { ghost.remove?.(); } catch {}
        toEl.classList?.remove('isFlyingIn');
        flightTargets.delete(toEl);
        if (typeof onArrive === 'function') onArrive();
      });
      return true;
    }

    function playLoad(boatItemEl, isFull, fromEl, toEl, art) {
      // Clear any previous flight hiding on this button on rapid re-tap.
      boatItemEl?.classList?.remove('isFlyingIn');
      flightTargets.delete(boatItemEl);
      const flew = fromEl && toEl ? playFlight(fromEl, toEl, art, animCfg.loadMs, () => {
        pulseClass(boatItemEl, 'isPopping', Math.min(config.PULSE.loadMaxMs, animCfg.loadMs));
      }) : false;
      if (!flew) pulseClass(boatItemEl, 'isPopping', animCfg.loadMs);
      if (isFull) playSfx('full');
      else playSfx('load');
    }

    function playReturn(deckItemEl, fromEl, toEl, art) {
      deckItemEl?.classList?.remove('isFlyingIn');
      flightTargets.delete(deckItemEl);
      const flew = fromEl && toEl ? playFlight(fromEl, toEl, art, animCfg.returnMs, () => {
        pulseClass(deckItemEl, 'isReturning', Math.min(config.PULSE.returnMaxMs, animCfg.returnMs));
      }) : false;
      if (!flew) pulseClass(deckItemEl, 'isReturning', animCfg.returnMs);
      playSfx('return');
    }

    function playReset(deckEl) {
      clearFlights();
      pulseClass(deckEl, 'isResetPulse', animCfg.returnMs);
      playSfx('return');
    }

    function playOverweight(deckItemEl, weightWrapEl) {
      pulseClass(deckItemEl, 'isBouncing', animCfg.bounceMs);
      pulseClass(weightWrapEl, 'isWarnPulse', animCfg.warnMs);
      playSfx('warn');
    }

    function finishArrival() {
      if (!arriving) return;
      arriving = false;
      setWake(false);
      elements.boatSailEl.classList.remove('isArriving');
      elements.ladderEl.classList.remove('isStowed', 'isLowering');
      elements.gameEl.inert = false;
    }

    function playArrival() {
      const { gameEl, boatSailEl, ladderEl } = elements;
      if (!motionEnabled || destroyed || doc?.hidden || arriving || sailingActive ||
          !gameEl || !boatSailEl || !ladderEl) return;
      arriving = true;
      gameEl.inert = true;
      ladderEl.classList.add('isStowed');
      function dock() {
        setWake(false);
        boatSailEl.classList.remove('isArriving');
        ladderEl.classList.remove('isStowed');
        if (!animCfg.ladderDropMs) return finishArrival();
        ladderEl.style.setProperty('--mr-drop-ms', animCfg.ladderDropMs + 'ms');
        ladderEl.classList.add('isLowering');
        schedule(animCfg.ladderDropMs, finishArrival);
      }
      if (!animCfg.sailInMs) return dock();
      boatSailEl.style.setProperty('--mr-arrival-ms', animCfg.sailInMs + 'ms');
      boatSailEl.classList.add('isArriving');
      setWake(true);
      schedule(animCfg.sailInMs, dock);
    }

    function completeSail() {
      const done = pendingSailDone;
      pendingSailDone = null;
      sailingActive = false;
      setWake(false);
      if (typeof done === 'function') done();
    }

    function playSailOut(onDone) {
      if (arriving || sailingActive) return false;
      const sailEl = elements.boatSailEl;
      if (!motionEnabled || !animCfg.sailOutMs || animCfg.sailOutMs <= 0) {
        if (typeof onDone === 'function') onDone();
        return true;
      }
      sailingActive = true;
      pendingSailDone = typeof onDone === 'function' ? onDone : null;
      const ladder = elements.ladderEl;
      function depart() {
        if (!sailingActive) return;
        ladder?.classList.add('isStowed');
        setWake(true);
        if (sailEl && sailEl.style) {
          sailEl.style.setProperty('--mr-sail-ms', animCfg.sailOutMs + 'ms');
          sailEl.classList.add('isSailing');
        }
        schedule(animCfg.sailOutMs, completeSail);
      }
      if (ladder && animCfg.ladderPullMs > 0) {
        ladder.style.setProperty('--mr-pull-ms', animCfg.ladderPullMs + 'ms');
        ladder.classList.add('isPulling');
        schedule(animCfg.ladderPullMs, depart);
      } else depart();
      return true;
    }

    function resetBoatPosition() {
      sailingActive = false;
      pendingSailDone = null;
      setWake(false);
      elements.boatSailEl?.classList?.remove('isSailing');
      elements.ladderEl?.classList.remove('isPulling', 'isStowed');
    }

    function cancelAll(flushSail) {
      if (flushSail) {
        for (const entry of [...activeCountUps]) entry.flush();
      } else {
        for (const entry of [...activeCountUps]) entry.stop();
      }
      clearTimers();
      finishArrival();
      clearFlights();
      elements.deckEl?.classList?.remove('isResetPulse');
      elements.weightWrapEl?.classList?.remove('isWarnPulse');
      elements.boatSailEl?.classList?.remove('isSailing');
      elements.ladderEl?.classList.remove('isPulling', 'isStowed');
      if (flushSail && sailingActive) {
        completeSail();
      } else {
        sailingActive = false;
        pendingSailDone = null;
        setWake(false);
      }
    }

    function setMuted(nextMuted) {
      muted = !!nextMuted;
      if (muted) setWake(false);
    }

    function onVisibilityChange() {
      if (doc && doc.hidden) {
        // Flush pending sail completion so returning to the tab never gets stuck in phase 'sailing'.
        cancelAll(true);
      }
    }

    doc?.addEventListener?.('visibilitychange', onVisibilityChange);

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAll(false);
      doc?.removeEventListener?.('visibilitychange', onVisibilityChange);
    }

    return Object.freeze({
      setBoatSink,
      playFlight,
      playLoad,
      playReturn,
      playReset,
      playOverweight,
      playArrival,
      playSailOut,
      playCountUp,
      resetBoatPosition,
      cancelAll,
      setMuted,
      isMotionEnabled: () => motionEnabled,
      isSailing: () => sailingActive,
      getSoundSource: () => soundInfo.source,
      getPendingTimerCount: () => timers.size + rafIds.size,
      getActiveFlightCount: () => activeFlights.size,
      destroy
    });
  }

  return Object.freeze({
    resolveSound,
    detectReducedMotion,
    createAnimator
  });
});
