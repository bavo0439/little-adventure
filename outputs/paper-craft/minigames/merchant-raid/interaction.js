// Merchant Raid — Phase 5A tap + Phase 5B Pointer Events drag handler (UMD, browser + Node testable).
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.MerchantRaidInteraction = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function isPointInsideRect(x, y, rect) {
    if (!rect || typeof rect.left !== 'number') return false;
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  }

  /**
   * Bind delegated tap + Pointer Events drag for deck ↔ boat interactions.
   * Preserves `attachTapHandlers` name for backward compatibility with Phase 5A.
   * @param {{
   *   deckEl:Element|null,
   *   boatEl:Element|null,
   *   deckDropEl?:Element|null,
   *   boatDropEl?:Element|null,
   *   controller:object,
   *   rules?:{tapEnabled?:boolean,dragEnabled?:boolean,dragThresholdPx?:number,allowUndo?:boolean},
   *   cargoApi?:{useMarkup?:(key:string)=>string},
   *   doc?:Document,
   *   win?:Window
   * }} params
   */
  function attachTapHandlers(params) {
    const deckEl = params?.deckEl || null;
    const boatEl = params?.boatEl || null;
    const deckDropEl = params?.deckDropEl || deckEl;
    const boatDropEl = params?.boatDropEl || boatEl;
    const controller = params?.controller;
    const cargoApi = params?.cargoApi || null;
    const rules = Object.assign(
      { tapEnabled: true, dragEnabled: true, dragThresholdPx: 8, allowUndo: true },
      params?.rules || {}
    );
    const doc = params?.doc || (typeof document !== 'undefined' ? document : null);
    const win = params?.win || (typeof window !== 'undefined' ? window : null);
    const threshold = Math.max(0, Number(rules.dragThresholdPx) || 0);

    let bound = false;
    let activeDrag = null; // { pointerId, source, itemId, art, sourceEl, startX, startY, dragging, capturedEl }
    let suppressClick = null; // { itemId, source, time }
    let ghostEl = null;
    let ghostSvg = null;

    function nowMs() {
      return typeof performance !== 'undefined' && typeof performance.now === 'function'
        ? performance.now()
        : Date.now();
    }

    function canDragNow() {
      if (!rules.dragEnabled) return false;
      const state = controller && typeof controller.getState === 'function' ? controller.getState() : null;
      if (state && state.phase !== 'playing') return false;
      return true;
    }

    function clearSuppress() {
      suppressClick = null;
    }

    function ensureGhost() {
      if (ghostEl || !doc?.body) return ghostEl;
      ghostEl = doc.createElement('div');
      ghostEl.className = 'mrDragGhost';
      ghostEl.hidden = true;
      ghostEl.setAttribute('aria-hidden', 'true');
      ghostSvg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      ghostSvg.setAttribute('viewBox', '0 0 100 100');
      ghostEl.append(ghostSvg);
      doc.body.append(ghostEl);
      return ghostEl;
    }

    function positionGhost(x, y) {
      if (!ghostEl) return;
      ghostEl.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0) translate(-50%, -50%)';
    }

    function clearDropHighlights() {
      deckDropEl?.classList?.remove('isDragOver');
      boatDropEl?.classList?.remove('isDragOver');
    }

    function getTargetDropEl(source) {
      return source === 'deck' ? boatDropEl : deckDropEl;
    }

    function startVisualDrag(drag, x, y) {
      drag.dragging = true;
      drag.sourceEl?.classList?.add('isDragging');
      const g = ensureGhost();
      if (g && ghostSvg) {
        if (cargoApi && typeof cargoApi.useMarkup === 'function' && drag.art) {
          ghostSvg.innerHTML = cargoApi.useMarkup(drag.art);
        } else {
          ghostSvg.innerHTML = '';
        }
        g.hidden = false;
        positionGhost(x, y);
      }
      if (drag.sourceEl && typeof drag.sourceEl.setPointerCapture === 'function') {
        try {
          drag.sourceEl.setPointerCapture(drag.pointerId);
          drag.capturedEl = drag.sourceEl;
        } catch {
          drag.capturedEl = null;
        }
      }
      const target = getTargetDropEl(drag.source);
      const rect = target && typeof target.getBoundingClientRect === 'function' ? target.getBoundingClientRect() : null;
      if (rect && isPointInsideRect(x, y, rect)) {
        target?.classList?.add('isDragOver');
      }
    }

    function cleanupDrag() {
      if (!activeDrag) return null;
      const ended = activeDrag;
      activeDrag = null;
      ended.sourceEl?.classList?.remove('isDragging');
      clearDropHighlights();
      if (ghostEl) {
        ghostEl.hidden = true;
      }
      if (ended.capturedEl && typeof ended.capturedEl.releasePointerCapture === 'function') {
        try {
          ended.capturedEl.releasePointerCapture(ended.pointerId);
        } catch {
          // Capture may already be released by the browser.
        }
      }
      return ended;
    }

    function cancelDrag() {
      const ended = cleanupDrag();
      if (ended && ended.dragging) {
        suppressClick = { itemId: ended.itemId, source: ended.source, time: nowMs() };
      }
    }

    function shouldSuppressClick(source, itemId) {
      if (!suppressClick) return false;
      const age = nowMs() - suppressClick.time;
      const matches = suppressClick.source === source && suppressClick.itemId === itemId && age <= 400;
      clearSuppress();
      return matches;
    }

    function findItemEl(event) {
      const target = event?.target;
      return target && typeof target.closest === 'function'
        ? target.closest('[data-item-id]')
        : null;
    }

    function onClick(source, event) {
      const target = findItemEl(event);
      if (!target) return;
      const itemId = target.dataset && target.dataset.itemId;
      if (!itemId) return;
      if (shouldSuppressClick(source, itemId)) {
        event.preventDefault();
        return;
      }
      if (!rules.tapEnabled) return;
      if (target.disabled) return;
      event.preventDefault();
      if (source === 'deck') controller.select(itemId);
      else controller.remove(itemId);
    }

    function onDeckClick(event) {
      onClick('deck', event);
    }

    function onBoatClick(event) {
      onClick('boat', event);
    }

    function onPointerDown(source, event) {
      // Starting a brand-new pointer clears any stale synthetic-click suppression so next tap is never eaten.
      clearSuppress();
      if (!canDragNow()) return;
      if (source === 'boat' && !rules.allowUndo) return;
      if (activeDrag) return; // Ignore secondary pointers while dragging.
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      const target = findItemEl(event);
      if (!target || target.disabled) return;
      const itemId = target.dataset && target.dataset.itemId;
      if (!itemId) return;

      activeDrag = {
        pointerId: event.pointerId,
        source,
        itemId,
        art: target.dataset.art || '',
        sourceEl: target,
        startX: event.clientX,
        startY: event.clientY,
        dragging: false,
        capturedEl: null
      };
    }

    function onDeckPointerDown(event) {
      onPointerDown('deck', event);
    }

    function onBoatPointerDown(event) {
      onPointerDown('boat', event);
    }

    function onPointerMove(event) {
      if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
      const dx = event.clientX - activeDrag.startX;
      const dy = event.clientY - activeDrag.startY;
      if (!activeDrag.dragging) {
        if (Math.hypot(dx, dy) < threshold) return;
        startVisualDrag(activeDrag, event.clientX, event.clientY);
      } else {
        positionGhost(event.clientX, event.clientY);
        const dropEl = getTargetDropEl(activeDrag.source);
        const rect = dropEl && typeof dropEl.getBoundingClientRect === 'function' ? dropEl.getBoundingClientRect() : null;
        dropEl?.classList?.toggle('isDragOver', !!(rect && isPointInsideRect(event.clientX, event.clientY, rect)));
      }
      if (typeof event.preventDefault === 'function') event.preventDefault();
    }

    function onPointerUp(event) {
      if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
      const dropEl = getTargetDropEl(activeDrag.source);
      const rect = dropEl && typeof dropEl.getBoundingClientRect === 'function' ? dropEl.getBoundingClientRect() : null;
      const inside = !!(rect && isPointInsideRect(event.clientX, event.clientY, rect));
      const ended = cleanupDrag();
      if (!ended || !ended.dragging) return;

      // Suppress the browser's synthetic click fired right after releasing a drag.
      suppressClick = { itemId: ended.itemId, source: ended.source, time: nowMs() };

      if (!inside) return;
      const state = controller && typeof controller.getState === 'function' ? controller.getState() : null;
      if (state && state.phase !== 'playing') return;

      if (ended.source === 'deck') controller.select(ended.itemId, { via: 'drag' });
      else controller.remove(ended.itemId, { via: 'drag' });
    }

    function onPointerCancel(event) {
      if (!activeDrag || (event.pointerId !== undefined && event.pointerId !== activeDrag.pointerId)) return;
      cancelDrag();
    }

    function onLostPointerCapture(event) {
      if (!activeDrag || (event.pointerId !== undefined && event.pointerId !== activeDrag.pointerId)) return;
      // Ignore bubbling lostpointercapture from child nodes (e.g. SVG <use>) handing capture to capturedEl.
      if (!activeDrag.capturedEl || event.target !== activeDrag.capturedEl) return;
      cancelDrag();
    }

    function onWindowBlur() {
      if (!activeDrag) return;
      cancelDrag();
    }

    function bind() {
      if (bound) return;
      bound = true;
      deckEl?.classList?.toggle('mrDragEnabled', !!rules.dragEnabled);
      boatEl?.classList?.toggle('mrDragEnabled', !!rules.dragEnabled);

      deckEl?.addEventListener('click', onDeckClick);
      boatEl?.addEventListener('click', onBoatClick);
      if (rules.dragEnabled) {
        deckEl?.addEventListener('pointerdown', onDeckPointerDown);
        boatEl?.addEventListener('pointerdown', onBoatPointerDown);
        deckEl?.addEventListener('lostpointercapture', onLostPointerCapture);
        boatEl?.addEventListener('lostpointercapture', onLostPointerCapture);
        win?.addEventListener?.('pointermove', onPointerMove);
        win?.addEventListener?.('pointerup', onPointerUp);
        win?.addEventListener?.('pointercancel', onPointerCancel);
        win?.addEventListener?.('blur', onWindowBlur);
      }
    }

    function unbind() {
      if (!bound) return;
      bound = false;
      cleanupDrag();
      clearSuppress();
      deckEl?.classList?.remove('mrDragEnabled');
      boatEl?.classList?.remove('mrDragEnabled');

      deckEl?.removeEventListener('click', onDeckClick);
      boatEl?.removeEventListener('click', onBoatClick);
      deckEl?.removeEventListener('pointerdown', onDeckPointerDown);
      boatEl?.removeEventListener('pointerdown', onBoatPointerDown);
      deckEl?.removeEventListener('lostpointercapture', onLostPointerCapture);
      boatEl?.removeEventListener('lostpointercapture', onLostPointerCapture);
      win?.removeEventListener?.('pointermove', onPointerMove);
      win?.removeEventListener?.('pointerup', onPointerUp);
      win?.removeEventListener?.('pointercancel', onPointerCancel);
      win?.removeEventListener?.('blur', onWindowBlur);
      if (ghostEl) {
        ghostEl.remove?.();
        ghostEl = null;
        ghostSvg = null;
      }
    }

    bind();
    return Object.freeze({
      bind,
      unbind,
      cancelDrag,
      isDragging: () => !!(activeDrag && activeDrag.dragging),
      getRules: () => ({ ...rules })
    });
  }

  return Object.freeze({
    attachTapHandlers,
    attachHandlers: attachTapHandlers,
    isPointInsideRect
  });
});
