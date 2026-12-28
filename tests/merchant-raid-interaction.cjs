// Permanent test suite for Merchant Raid Phase 5A tap + Phase 5B Pointer Events drag.
const assert = require('assert');
const path = require('path');

const raidDir = path.resolve(__dirname, '../outputs/paper-craft/minigames/merchant-raid');
const configApi = require(path.join(raidDir, 'config.js'));
const itemsApi = require(path.join(raidDir, 'items.js'));
const cargoApi = require(path.join(raidDir, 'art/cargo.js'));
const controllerApi = require(path.join(raidDir, 'controller.js'));
const interactionApi = require(path.join(raidDir, 'interaction.js'));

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

function makeEl(tag, rect = null) {
  const listeners = new Map();
  let captured = null;
  const el = {
    tag,
    hidden: false,
    disabled: false,
    dataset: {},
    attrs: {},
    style: {},
    innerHTML: '',
    children: [],
    parentNode: null,
    classList: makeClassList(),
    setAttribute(k, v) { this.attrs[k] = String(v); },
    append(...nodes) {
      for (const n of nodes) {
        if (n && typeof n === 'object') n.parentNode = this;
        this.children.push(n);
      }
    },
    remove() {
      if (this.parentNode) {
        this.parentNode.children = this.parentNode.children.filter(x => x !== this);
        this.parentNode = null;
      }
    },
    getBoundingClientRect: () => rect,
    setPointerCapture(id) { captured = id; },
    releasePointerCapture(id) { if (captured === id) captured = null; },
    getCaptured: () => captured,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      if (!listeners.has(type)) return;
      listeners.set(type, listeners.get(type).filter(x => x !== fn));
    },
    listenerCount(type) {
      return (listeners.get(type) || []).length;
    },
    emit(type, extra = {}) {
      let prevented = false;
      const evt = Object.assign(
        { type, target: this, button: 0, pointerId: 1, pointerType: 'mouse', clientX: 0, clientY: 0, preventDefault() { prevented = true; } },
        extra
      );
      for (const fn of [...(listeners.get(type) || [])]) fn(evt);
      return prevented;
    },
    closest(sel) {
      if (sel === '[data-item-id]' && this.dataset.itemId) return this;
      return this.parentNode && this.parentNode.closest ? this.parentNode.closest(sel) : null;
    }
  };
  return el;
}

function createHarness(ruleOverrides = {}) {
  const deckRect = { left: 100, top: 100, right: 500, bottom: 320 };
  const boatRect = { left: 120, top: 420, right: 480, bottom: 600 };

  const body = makeEl('body');
  const doc = {
    body,
    createElement: tag => makeEl(tag),
    createElementNS: (_, tag) => makeEl(tag)
  };
  const win = makeEl('window');

  const deckFrame = makeEl('div', deckRect);
  const deckGrid = makeEl('div', deckRect);
  deckFrame.append(deckGrid);
  const boatFrame = makeEl('div', boatRect);
  const boatCargo = makeEl('div', boatRect);
  boatFrame.append(boatCargo);

  const deckCards = new Map();
  const boatCards = new Map();
  const controller = controllerApi.createController({
    mode: 'fixture',
    config: configApi.DEFAULT_CONFIG,
    catalog: itemsApi.DEFAULT_ITEMS
  });

  for (const item of controller.getState().items) {
    const dc = makeEl('button');
    dc.dataset = { itemId: item.id, art: item.art };
    deckGrid.append(dc);
    deckCards.set(item.id, dc);

    const bc = makeEl('button');
    bc.dataset = { itemId: item.id, art: item.art };
    bc.hidden = true;
    boatCargo.append(bc);
    boatCards.set(item.id, bc);
  }

  const unsub = controller.subscribe(snap => {
    const set = new Set(snap.state.selectedIds);
    for (const [id, dc] of deckCards.entries()) dc.disabled = set.has(id) || snap.state.phase !== 'playing';
    for (const [id, bc] of boatCards.entries()) {
      bc.hidden = !set.has(id);
      bc.disabled = snap.state.phase !== 'playing';
    }
  });

  const rules = Object.assign({}, configApi.DEFAULT_CONFIG.rules, ruleOverrides);
  const handle = interactionApi.attachTapHandlers({
    deckEl: deckGrid,
    boatEl: boatCargo,
    deckDropEl: deckFrame,
    boatDropEl: boatFrame,
    cargoApi,
    controller,
    rules,
    doc,
    win
  });

  return {
    controller,
    handle,
    body,
    doc,
    win,
    deckFrame,
    deckGrid,
    boatFrame,
    boatCargo,
    deckCards,
    boatCards,
    cleanup() {
      handle.unbind();
      unsub();
      controller.destroy();
    }
  };
}

function testTapAndDragBothDirections() {
  const h = createHarness();
  try {
    // 1) Tap regression: select fix-1 (diamond 2/6) & remove via boat click
    h.deckGrid.emit('click', { target: h.deckCards.get('fix-1') });
    assert.deepStrictEqual([...h.controller.getState().selectedIds], ['fix-1']);
    h.boatCargo.emit('click', { target: h.boatCards.get('fix-1') });
    assert.deepStrictEqual([...h.controller.getState().selectedIds], []);

    // 2) Drag below threshold (5px < 8px) does NOT start drag
    const crown = h.deckCards.get('fix-3');
    h.deckGrid.emit('pointerdown', { target: crown, pointerId: 1, clientX: 200, clientY: 180 });
    h.win.emit('pointermove', { pointerId: 1, clientX: 204, clientY: 183 });
    assert.strictEqual(h.handle.isDragging(), false);
    h.win.emit('pointerup', { pointerId: 1, clientX: 204, clientY: 183 });
    assert.deepStrictEqual([...h.controller.getState().selectedIds], []);

    // 3) Mouse drag Deck -> visible Boat hull (not only cargo slot area!)
    h.deckGrid.emit('pointerdown', { target: crown, pointerId: 2, pointerType: 'mouse', clientX: 200, clientY: 180 });
    h.win.emit('pointermove', { pointerId: 2, clientX: 200, clientY: 200 });
    assert.strictEqual(h.handle.isDragging(), true);
    assert.strictEqual(crown.classList.contains('isDragging'), true);
    assert.strictEqual(crown.getCaptured(), 2);
    const ghost = h.body.children.find(el => el.className === 'mrDragGhost');
    assert.ok(ghost && !ghost.hidden, 'Drag ghost must be visible');
    assert.ok(ghost.children[0].innerHTML.includes('href="#cargo-item-crown"'), 'Ghost must reuse SVG defs');

    // Move inside boatFrame -> highlight .isDragOver
    h.win.emit('pointermove', { pointerId: 2, clientX: 160, clientY: 460 });
    assert.strictEqual(h.boatFrame.classList.contains('isDragOver'), true);

    // Ignore secondary pointer while dragging
    h.deckGrid.emit('pointerdown', { target: h.deckCards.get('fix-1'), pointerId: 99, pointerType: 'touch', clientX: 150, clientY: 150 });
    h.win.emit('pointerup', { pointerId: 99, clientX: 250, clientY: 500 });
    assert.strictEqual(h.handle.isDragging(), true, 'Secondary pointer must not end active drag');

    // Release inside boatFrame -> selects crown ONCE, cleans ghost & highlight
    h.win.emit('pointerup', { pointerId: 2, clientX: 160, clientY: 460 });
    assert.strictEqual(h.handle.isDragging(), false);
    assert.strictEqual(ghost.hidden, true);
    assert.strictEqual(h.boatFrame.classList.contains('isDragOver'), false);
    assert.strictEqual(crown.classList.contains('isDragging'), false);
    assert.deepStrictEqual([...h.controller.getState().selectedIds], ['fix-3']);

    // Trailing synthetic click must be suppressed (no duplicate call!)
    let prevented = h.deckGrid.emit('click', { target: crown });
    assert.strictEqual(prevented, true);

    // Next real tap on another item MUST NOT be swallowed (even without synthetic click on previous item)
    h.deckGrid.emit('pointerdown', { target: h.deckCards.get('fix-1'), pointerId: 3, pointerType: 'touch', clientX: 150, clientY: 160 });
    h.win.emit('pointermove', { pointerId: 3, clientX: 240, clientY: 500 });
    h.win.emit('pointerup', { pointerId: 3, clientX: 240, clientY: 500 }); // note: NO synthetic click dispatched!
    assert.deepStrictEqual([...h.controller.getState().selectedIds], ['fix-3', 'fix-1']);
    // Now immediately tap fix-6 (coins) -> must work!
    h.deckGrid.emit('pointerdown', { target: h.deckCards.get('fix-6'), pointerId: 4, pointerType: 'touch', clientX: 300, clientY: 160 });
    h.win.emit('pointerup', { pointerId: 4, clientX: 300, clientY: 160 });
    h.deckGrid.emit('click', { target: h.deckCards.get('fix-6') });
    assert.deepStrictEqual([...h.controller.getState().selectedIds], ['fix-3', 'fix-1', 'fix-6']);
    assert.strictEqual(h.controller.getSnapshot().totals.totalValue, 25);

    // 4) Touch drag Boat -> Deck returns item
    const coinBoat = h.boatCards.get('fix-6');
    h.boatCargo.emit('pointerdown', { target: coinBoat, pointerId: 5, pointerType: 'touch', clientX: 300, clientY: 480 });
    h.win.emit('pointermove', { pointerId: 5, clientX: 300, clientY: 200 });
    assert.strictEqual(h.deckFrame.classList.contains('isDragOver'), true);
    h.win.emit('pointerup', { pointerId: 5, clientX: 300, clientY: 200 });
    assert.strictEqual(h.deckFrame.classList.contains('isDragOver'), false);
    assert.deepStrictEqual([...h.controller.getState().selectedIds], ['fix-3', 'fix-1']);

    // 5) Overweight drag onto boat rejected cleanly (totals stay 8 kg / 21 coins)
    const chest = h.deckCards.get('fix-4');
    h.deckGrid.emit('pointerdown', { target: chest, pointerId: 6, clientX: 250, clientY: 220 });
    h.win.emit('pointermove', { pointerId: 6, clientX: 260, clientY: 490 });
    h.win.emit('pointerup', { pointerId: 6, clientX: 260, clientY: 490 });
    assert.deepStrictEqual([...h.controller.getState().selectedIds], ['fix-3', 'fix-1']);
    assert.strictEqual(h.controller.getSnapshot().feedback.kind, 'error');
    assert.ok(h.controller.getSnapshot().feedback.text.includes('เกิน 3 กก.'));

    // 6) Drop outside boat cancels cleanly
    h.deckGrid.emit('pointerdown', { target: chest, pointerId: 7, clientX: 250, clientY: 220 });
    h.win.emit('pointermove', { pointerId: 7, clientX: 10, clientY: 700 });
    assert.strictEqual(h.boatFrame.classList.contains('isDragOver'), false);
    h.win.emit('pointerup', { pointerId: 7, clientX: 10, clientY: 700 });
    assert.deepStrictEqual([...h.controller.getState().selectedIds], ['fix-3', 'fix-1']);
  } finally {
    h.cleanup();
  }
}

function testCancelCleanupAndConfigFlags() {
  const h = createHarness();
  const diamond = h.deckCards.get('fix-1');

  // pointercancel cleanup
  h.deckGrid.emit('pointerdown', { target: diamond, pointerId: 10, clientX: 200, clientY: 160 });
  h.win.emit('pointermove', { pointerId: 10, clientX: 240, clientY: 480 });
  assert.strictEqual(h.handle.isDragging(), true);
  h.win.emit('pointercancel', { pointerId: 10 });
  assert.strictEqual(h.handle.isDragging(), false);
  assert.strictEqual(h.boatFrame.classList.contains('isDragOver'), false);
  assert.deepStrictEqual([...h.controller.getState().selectedIds], []);

  // lostpointercapture bubbling from child <use> transferring capture to button MUST NOT cancel drag
  const childUse = makeEl('use');
  diamond.append(childUse);
  h.deckGrid.emit('pointerdown', { target: childUse, pointerId: 11, pointerType: 'touch', clientX: 200, clientY: 160 });
  h.win.emit('pointermove', { pointerId: 11, clientX: 240, clientY: 480 });
  assert.strictEqual(h.handle.isDragging(), true);
  h.deckGrid.emit('lostpointercapture', { target: childUse, pointerId: 11 });
  assert.strictEqual(h.handle.isDragging(), true, 'Child lostpointercapture must not cancel button drag');
  h.win.emit('pointerup', { pointerId: 11, clientX: 240, clientY: 480 });
  assert.deepStrictEqual([...h.controller.getState().selectedIds], ['fix-1']);
  h.controller.reset();

  // lostpointercapture on capturedEl itself cancels cleanly
  h.deckGrid.emit('pointerdown', { target: diamond, pointerId: 13, clientX: 200, clientY: 160 });
  h.win.emit('pointermove', { pointerId: 13, clientX: 240, clientY: 480 });
  h.deckGrid.emit('lostpointercapture', { target: diamond, pointerId: 13 });
  assert.strictEqual(h.handle.isDragging(), false);
  assert.deepStrictEqual([...h.controller.getState().selectedIds], []);

  // window blur cleanup
  h.deckGrid.emit('pointerdown', { target: diamond, pointerId: 12, clientX: 200, clientY: 160 });
  h.win.emit('pointermove', { pointerId: 12, clientX: 240, clientY: 480 });
  h.win.emit('blur');
  assert.strictEqual(h.handle.isDragging(), false);
  assert.deepStrictEqual([...h.controller.getState().selectedIds], []);

  // unbind removes listeners & ghost
  h.handle.unbind();
  assert.strictEqual(h.deckGrid.listenerCount('pointerdown'), 0);
  assert.strictEqual(h.win.listenerCount('pointermove'), 0);
  assert.strictEqual(h.body.children.filter(el => el.className === 'mrDragGhost').length, 0);

  // dragEnabled=false allows tap only
  const tapOnly = createHarness({ tapEnabled: true, dragEnabled: false });
  try {
    tapOnly.deckGrid.emit('pointerdown', { target: tapOnly.deckCards.get('fix-1'), pointerId: 1, clientX: 200, clientY: 160 });
    tapOnly.win.emit('pointermove', { pointerId: 1, clientX: 240, clientY: 480 });
    assert.strictEqual(tapOnly.handle.isDragging(), false);
    tapOnly.win.emit('pointerup', { pointerId: 1, clientX: 240, clientY: 480 });
    assert.deepStrictEqual([...tapOnly.controller.getState().selectedIds], []);
    tapOnly.deckGrid.emit('click', { target: tapOnly.deckCards.get('fix-1') });
    assert.deepStrictEqual([...tapOnly.controller.getState().selectedIds], ['fix-1']);
  } finally {
    tapOnly.cleanup();
  }

  // tapEnabled=false allows drag only
  const dragOnly = createHarness({ tapEnabled: false, dragEnabled: true, dragThresholdPx: 12 });
  try {
    dragOnly.deckGrid.emit('click', { target: dragOnly.deckCards.get('fix-1') });
    assert.deepStrictEqual([...dragOnly.controller.getState().selectedIds], []);
    dragOnly.deckGrid.emit('pointerdown', { target: dragOnly.deckCards.get('fix-1'), pointerId: 1, clientX: 200, clientY: 160 });
    dragOnly.win.emit('pointermove', { pointerId: 1, clientX: 210, clientY: 160 }); // 10px < 12px
    assert.strictEqual(dragOnly.handle.isDragging(), false);
    dragOnly.win.emit('pointermove', { pointerId: 1, clientX: 240, clientY: 480 }); // past threshold
    assert.strictEqual(dragOnly.handle.isDragging(), true);
    dragOnly.win.emit('pointerup', { pointerId: 1, clientX: 240, clientY: 480 });
    assert.deepStrictEqual([...dragOnly.controller.getState().selectedIds], ['fix-1']);
  } finally {
    dragOnly.cleanup();
  }
}

function testBlockedDuringConfirmDialog() {
  const h = createHarness();
  try {
    h.controller.select('fix-1');
    h.controller.openConfirm();
    assert.strictEqual(h.controller.getState().phase, 'confirming');
    h.deckGrid.emit('pointerdown', { target: h.deckCards.get('fix-3'), pointerId: 1, clientX: 200, clientY: 160 });
    h.win.emit('pointermove', { pointerId: 1, clientX: 240, clientY: 480 });
    assert.strictEqual(h.handle.isDragging(), false);
    h.win.emit('pointerup', { pointerId: 1, clientX: 240, clientY: 480 });
    assert.deepStrictEqual([...h.controller.getState().selectedIds], ['fix-1']);
    h.controller.cancelConfirm();
    assert.strictEqual(h.controller.getState().phase, 'playing');
  } finally {
    h.cleanup();
  }
}

testTapAndDragBothDirections();
testCancelCleanupAndConfigFlags();
testBlockedDuringConfirmDialog();
console.log('PASS: Merchant Raid Phase 5B drag & tap interaction verified.');
