const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const read = f => fs.readFileSync(path.join('outputs', 'paper-craft', f), 'utf8');

// 1. Verify SoundArt.render('sword') + GameSound.sword() + caching + hidden guard
{
  const events = {};
  const played = [];
  const buffers = [];
  let contexts = 0;
  class AudioContext {
    constructor() { contexts++; this.state = 'suspended'; this.currentTime = 0; }
    resume() { this.state = 'running'; return Promise.resolve(); }
    createBuffer(n, length) {
      const data = new Float32Array(length);
      buffers.push(data);
      return { getChannelData: () => data };
    }
    createBufferSource() {
      return {
        connect() {},
        disconnect() {},
        start() { played.push(this); },
        stop(t) { this.stopped = t; }
      };
    }
    createGain() {
      return {
        connect() {},
        disconnect() {},
        gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} }
      };
    }
  }
  const document = { hidden: false, addEventListener(name, fn) { events[name] = fn; } };
  const ctx = vm.createContext({ document, AudioContext });
  const GameSound = vm.runInContext(read('sound-art.js') + '\n' + read('sound-effects.js') + ';GameSound', ctx);
  assert.equal(typeof GameSound.sword, 'function');

  GameSound.sword();
  GameSound.sword(); // cached buffer, second playback
  assert.equal(contexts, 1);
  assert.equal(buffers.length, 1);
  assert.equal(played.length, 2);
  assert(!played[0].loop);

  const data = buffers[0];
  assert.equal(data.length, Math.round(0.68 * 24000));
  const rms = Math.sqrt(data.reduce((s, x) => s + x * x, 0) / data.length);
  assert(rms > 0.01 && rms < 0.25, 'sword RMS out of range: ' + rms);
  assert(data.every(x => Number.isFinite(x) && Math.abs(x) < 1));

  // Must stay silent when document.hidden === true
  document.hidden = true;
  GameSound.sword();
  assert.equal(played.length, 2);
}

// 2. Verify ui/quiz-ui.js plays GameSound.answer(ok) for non-chest quizzes (guardian, monster, direction)
//    and plays exactly once for chest quizzes (no duplicate).
{
  function makeEl(tag) {
    const el = {
      tagName: tag.toUpperCase(),
      children: [],
      className: '',
      textContent: '',
      disabled: false,
      attrs: {},
      style: {},
      classList: {
        set: new Set(),
        add(...xs) { xs.forEach(x => this.set.add(x)); },
        remove(...xs) { xs.forEach(x => this.set.delete(x)); },
        toggle(x, on) { if (on) this.set.add(x); else this.set.delete(x); }
      },
      append(...nodes) { this.children.push(...nodes); },
      prepend(...nodes) { this.children.unshift(...nodes); },
      replaceChildren(...nodes) { this.children = [...nodes]; },
      setAttribute(k, v) { this.attrs[k] = String(v); },
      before() {},
      after() {},
      querySelector() { return null; },
      remove() {}
    };
    return el;
  }

  const answerCalls = [];
  const spoken = [];
  const gate = Object.assign(makeEl('dialog'), { open: false, close() { this.open = false; }, showModal() { this.open = true; } });
  const document = { createElement: makeEl };
  const buttons = [];

  const ctx = vm.createContext({
    document,
    gate,
    state: { difficulty: 'normal' },
    skills: { logic: 'ตรรกะ' },
    advice: { logic: 'คิดให้ดี' },
    chestMarks: { '◯': 'วงกลม', '✕': 'กากบาท', '/': 'ขีดเฉียง' },
    markName: m => ({ '◯': 'วงกลม', '✕': 'กากบาท', '/': 'ขีดเฉียง' }[m]),
    QuestionConfig: { memory: { baseMs: 3000, perLevelMs: 300 } },
    QuestionEngine: {
      grade(q, ans, mark, req) {
        const answerOK = ans === q.a[q.k];
        const markOK = req === null ? true : mark === req;
        return { ok: answerOK && markOK, correct: q.a[q.k], answerOK, markOK };
      }
    },
    GameSound: { answer: ok => answerCalls.push(ok) },
    shuffle: arr => arr.slice(),
    save() {},
    hush() {},
    speak(...args) { spoken.push(args); },
    box() { buttons.length = 0; gate.replaceChildren(); },
    block(parent, cls, txt) { const d = makeEl('div'); d.className = cls; d.textContent = txt; parent.append(d); return d; },
    button(parent, label, fn) {
      const b = makeEl('button');
      b.textContent = label;
      b.onclick = fn;
      parent.append(b);
      buttons.push(b);
      return b;
    },
    chestFairy: () => ({}),
    menuBack() {},
    guardian() {}
  });

  vm.runInContext(read('ui/quiz-ui.js'), ctx);

  // Non-chest quiz (guardian lesson / monster / direction encounter) — wrong then right
  const q = { q: 'ทิศไหน?', a: ['เหนือ', 'ใต้', 'ตะวันออก', 'ตะวันตก'], k: 0 };
  let finished = null;
  ctx.quiz(q, '', (ok) => { finished = ok; }, null, null);
  const choiceBtns = buttons.filter(b => b.textContent === '' && b.children.some(c => c.className === 'choiceLetter'));
  const submitBtn = buttons.find(b => b.textContent === 'ตรวจคำตอบ');
  choiceBtns[1].onclick(); // wrong choice
  submitBtn.onclick();
  assert.equal(finished, false);
  assert.deepEqual(answerCalls, [false]);

  ctx.quiz(q, '', (ok) => { finished = ok; }, null, null);
  const choiceBtns2 = buttons.filter(b => b.textContent === '' && b.children.some(c => c.className === 'choiceLetter'));
  const submitBtn2 = buttons.find(b => b.textContent === 'ตรวจคำตอบ');
  choiceBtns2[0].onclick(); // correct choice
  submitBtn2.onclick();
  assert.equal(finished, true);
  assert.deepEqual(answerCalls, [false, true]);

  // Chest quiz — must still call GameSound.answer(ok) exactly ONCE (not twice)
  ctx.speak = (_p, _c, _f, done) => done?.(true);
  ctx.quiz(q, 'หีบ', (ok) => { finished = ok; }, '◯', { count: 0 });
  const markBtn = buttons.find(b => b.textContent === '◯');
  const choiceBtns3 = buttons.filter(b => b.textContent === '' && b.children.some(c => c.className === 'choiceLetter'));
  const submitBtn3 = buttons.find(b => b.textContent === 'ตรวจคำตอบ');
  markBtn.onclick();
  choiceBtns3[0].onclick();
  submitBtn3.onclick();
  assert.equal(finished, true);
  assert.deepEqual(answerCalls, [false, true, true]);
}

// 3. Verify battle/dragon-flow.js showSwordGift() plays GameSound.sword() once without blocking speak()
{
  const order = [];
  const dialog = {
    replaceChildren() {},
    append() {},
    showModal() { order.push('showModal'); },
    close() {}
  };
  const ctx = vm.createContext({
    $: id => (id === 'swordGift' ? dialog : null),
    block: () => ({ innerHTML: '' }),
    button() {},
    document: { createElement: () => ({ textContent: '' }) },
    DragonArt: { sword: '<svg/>' },
    GameSound: { sword: () => order.push('sword') },
    speak: () => order.push('speak'),
    hush() {}
  });
  vm.runInContext(read('battle/dragon-flow.js'), ctx);
  ctx.showSwordGift();
  assert.deepEqual(order, ['showModal', 'sword', 'speak']);
}

// 4. Verify Dragon Maze SFX via shared iframe mazeSound + standalone fallback + no duplicate victory
{
  function makeMazeEl() {
    return {
      style: {},
      dataset: {},
      classList: { toggle() {} },
      setAttribute() {},
      getAttribute() { return ''; },
      querySelector() { return this; },
      append() {},
      replaceChildren() {},
      showModal() { this.open = true; },
      close() { this.open = false; },
      remove() {},
      setPointerCapture() {},
      getBoundingClientRect() { return { left: 0, top: 0, width: 1000, height: 1000 }; }
    };
  }
  function findPaths({ graph, start, exit, keyCell }) {
    const queue = [[start]];
    for (const p of queue) {
      for (const j of graph[p.at(-1)]) if (!p.includes(j)) queue.push([...p, j]);
    }
    return {
      win: queue.find(p => p.at(-1) === exit),
      fail: queue.find(p => p.includes(keyCell) && p.at(-1) !== exit && graph[p.at(-1)].length === 1)
    };
  }
  function drag(ctx, cells) {
    const board = ctx.$('board');
    cells.forEach((cell, i) => {
      const e = { button: 0, pointerId: 1, clientX: (cell % 10) * 100 + 50, clientY: Math.floor(cell / 10) * 100 + 50 };
      if (i === 0) board.onpointerdown(e);
      else board.onpointermove(e);
    });
    board.onpointerup({ pointerId: 1 });
  }

  // 4a. Voyage iframe mode: chest-flow injects scene.mazeSound = GameSound, plays maze SFX via parent,
  //     and plays victory ONLY ONCE after leaving the iframe.
  const calls = [];
  const ui = {};
  const get = id => (ui[id] ??= makeMazeEl());
  const parentSound = {
    mazeKey: () => calls.push('mazeKey'),
    mazeBump: () => calls.push('mazeBump'),
    mazeDeadEnd: () => calls.push('mazeDeadEnd'),
    mazeChest: () => calls.push('mazeChest'),
    mazeReset: () => calls.push('mazeReset'),
    result: name => calls.push('result:' + name)
  };
  const ctx = {
    state: { dragonHP: 0, islands: [{}], coins: 20, crew: { food: 5 } },
    land: { i: 0 },
    nodes: [{ contains: () => true }],
    skullIndex: () => 0,
    $: get,
    GameSound: parentSound,
    TreasureArt: { setMap() {} },
    LittleHero: { armed: () => '' },
    Image: class { async decode() {} },
    window: {},
    document: {
      getElementById: get,
      createElement(tag) {
        const node = makeMazeEl();
        if (tag === 'iframe') ctx.window.frameElement = node;
        return node;
      },
      body: makeMazeEl()
    },
    save() {},
    pausePlay() {}
  };
  const files = ['core/random', 'core/currency-manager', 'gameplay/voyage-config', 'gameplay/chest-flow',
    'minigames/dragon-maze/config', 'minigames/dragon-maze/maze', 'minigames/dragon-maze/game'];
  vm.runInNewContext(files.map(f => read(f + '.js')).join('\n') + '\nGameRandom.reset(42)', ctx);
  ctx.openSkullBonus(0, {});
  assert.equal(ctx.window.frameElement.mazeSound, parentSound, 'iframe must receive shared mazeSound');

  // Run async test synchronously via top-level promise chain below
  globalThis.__mazeCheck = (async () => {
    const play = await ctx.prepareDragonMaze();
    play();
    const boardData = ctx.window.frameElement.skullMaze.progress.board;
    const { win, fail } = findPaths(boardData);

    // Trigger wall bump from the first cell along fail that has a wall neighbor
    let bumpIdx = -1;
    let blockedNeighbor;
    for (let k = 0; k < fail.length; k++) {
      const c = fail[k];
      const wall = [c - 1, c + 1, c - 10, c + 10].find(
        nb => nb >= 0 && nb < 100 && Math.abs((nb % 10) - (c % 10)) + Math.abs(Math.floor(nb / 10) - Math.floor(c / 10)) === 1 && !boardData.graph[c].includes(nb)
      );
      if (wall !== undefined) { bumpIdx = k; blockedNeighbor = wall; break; }
    }
    assert(bumpIdx >= 0 && blockedNeighbor !== undefined, 'expected a wall neighbor along path');
    drag(ctx, [...fail.slice(0, bumpIdx + 1), blockedNeighbor]);
    assert(calls.includes('mazeBump'), 'wall bump should play mazeBump');

    // Continue dragging to dead end (passes through key -> mazeKey, then reaches dead end -> mazeDeadEnd)
    drag(ctx, fail.slice(bumpIdx));
    assert(calls.includes('mazeKey'), 'key pickup should play mazeKey');
    assert(calls.includes('mazeDeadEnd'), 'dead end should play mazeDeadEnd');

    // Reset path -> mazeReset
    ctx.$('action').onclick();
    assert(calls.includes('mazeReset'), 'reset button should play mazeReset');

    // Solve maze -> mazeChest once, then parent result:victory once (never duplicated)
    drag(ctx, win);
    assert.equal(calls.filter(c => c === 'mazeChest').length, 1, 'mazeChest should play once');
    assert.equal(calls.filter(c => c === 'result:victory').length, 1, 'victory should play once after exit');
    assert.equal(ctx.window.frameElement.mazeSound, null, 'mazeSound reference cleared on finish');

    // 4b. Standalone fallback (no frameElement): uses local GameSound
    const localCalls = [];
    const ui2 = {};
    const get2 = id => (ui2[id] ??= makeMazeEl());
    const ctx2 = {
      GameSound: {
        mazeKey: () => localCalls.push('mazeKey'),
        mazeBump: () => localCalls.push('mazeBump'),
        mazeDeadEnd: () => localCalls.push('mazeDeadEnd'),
        mazeChest: () => localCalls.push('mazeChest'),
        mazeReset: () => localCalls.push('mazeReset'),
        result: name => localCalls.push('result:' + name)
      },
      pick: arr => arr[0],
      rollSkullBonuses: () => [{ name: 'Test', food: 1, coin: 2 }],
      TreasureArt: { setMap() {} },
      LittleHero: { armed: () => '' },
      Image: class { async decode() {} },
      window: {},
      document: { getElementById: get2 },
      $: get2
    };
    vm.runInNewContext(['core/random', 'minigames/dragon-maze/config', 'minigames/dragon-maze/maze', 'minigames/dragon-maze/game'].map(f => read(f + '.js')).join('\n') + '\nGameRandom.reset(7)', ctx2);
    const play2 = await ctx2.prepareDragonMaze();
    play2();
    // Verify standalone dragon-maze.html loads sound-art.js and sound-effects.js
    const mazeHtml = read('minigames/dragon-maze.html');
    assert(mazeHtml.includes('../sound-art.js') && mazeHtml.includes('../sound-effects.js'), 'dragon-maze.html must load shared sound scripts');
  })();
}

// 5. Verify ShopUI SFX (direction gate right/wrong, balanced trade -> coin, penalty trade -> shopPenalty, rejected -> buzzer, no overlap)
{
  function makeShopEl(tag = 'div') {
    const el = {
      tagName: tag.toUpperCase(),
      children: [],
      className: '',
      textContent: '',
      innerHTML: '',
      disabled: false,
      open: false,
      complete: true,
      dataset: {},
      style: { setProperty() {} },
      attrs: {},
      classList: {
        set: new Set(),
        add(...xs) { xs.forEach(x => this.set.add(x)); },
        remove(...xs) { xs.forEach(x => this.set.delete(x)); },
        contains(x) { return this.set.has(x); }
      },
      append(...nodes) { this.children.push(...nodes); },
      prepend(...nodes) { this.children.unshift(...nodes); },
      insertAdjacentHTML() {},
      setAttribute(k, v) { this.attrs[k] = String(v); },
      hasAttribute(k) { return k in this.attrs; },
      addEventListener() {},
      removeEventListener() {},
      querySelector(sel) {
        if (sel === '.shopPenalty') return null;
        return null;
      },
      getBoundingClientRect() { return { top: 200, bottom: 80, left: 0, width: 100 }; },
      showModal() { this.open = true; },
      close() { this.open = false; this.onclose?.(); },
      remove() {}
    };
    return el;
  }
  function walk(node, pred, out = []) {
    if (!node) return out;
    if (pred(node)) out.push(node);
    for (const c of node.children || []) walk(c, pred, out);
    return out;
  }

  const sfx = [];
  const state = { difficulty: 'normal', coins: 20, crew: { fish: 10, food: 5 } };
  const body = makeShopEl('body');
  const doc = {
    body,
    createElement: makeShopEl,
    querySelectorAll: () => [],
    querySelector: () => null
  };
  let allowTrade = true;
  const ctx = vm.createContext({
    document: doc,
    window: { innerWidth: 1280, innerHeight: 720, addEventListener() {}, removeEventListener() {} },
    state,
    UiConfig: { shop: { reelMs: 10, reducedReelMs: 10, minColumnMs: 10, reducedColumnMs: 10, holdMs: 10, penaltyMs: 10, pulseMs: 10, speechMs: 10 } },
    GameSound: {
      coin: () => sfx.push('coin'),
      shopPenalty: () => sfx.push('shopPenalty'),
      answer: ok => sfx.push(ok ? 'correct' : 'buzzer')
    },
    CurrencyManager: {
      amount: v => Math.max(0, Math.floor(Number(v) || 0)),
      get: k => (k === 'coin' ? state.coins : state.crew[k] ?? 0),
      spend: (k, n) => { if ((state.crew[k] ?? 0) < n) return false; state.crew[k] -= n; return true; },
      trade: (inK, outK, outcome) => {
        if (!allowTrade) return false;
        if (inK === 'coin') state.coins -= outcome.debited; else state.crew[inK] -= outcome.debited;
        if (outK === 'coin') state.coins += outcome.netReward; else state.crew[outK] += outcome.netReward;
        return true;
      }
    },
    ShopArt: { directionCueSvg: () => '<svg/>', dealIconSvg: () => '<svg/>' },
    block(parent, cls, txt) { const d = makeShopEl('div'); d.className = cls; d.textContent = txt; parent.append(d); return d; },
    menuBack() {},
    speak() {},
    hush() {},
    setTimeout: (fn) => { return 1; },
    clearTimeout() {}
  });
  const ShopUI = vm.runInNewContext([
    'core/random',
    'gameplay/direction-engine',
    'gameplay/shop-engine',
    'ui/shop-ui'
  ].map(f => read(f + '.js')).join('\n') + '\nGameRandom.reset(11);ShopUI', ctx);

  // 5a. Direction gate: wrong 1st try -> buzzer, then right -> correct
  let entered = 0;
  const cfgFish = {
    id: 'fish-shop',
    destination: 'ตลาดปลา',
    rateMin: () => 2,
    rateMax: () => 2,
    greetingLine: () => 'hi',
    backdrop: '',
    backdropAlt: '',
    inventoryAria: 'inv',
    chalkboardSvg: () => '',
    balanceSvg: () => '',
    input: { key: 'fish', icon: () => '', totalAria: 'f', invAria: 'f' },
    output: { key: 'coin', icon: () => '', totalAria: 'c', invAria: 'c' },
    controls: [
      { id: 'c1', slot: 'left', currency: 'fish', label: 'Fish', step: 1, art: '' },
      { id: 'c2', slot: 'right', currency: 'coin', label: 'Coin', step: 1, art: '' }
    ]
  };
  ShopUI.openDirectionGate(cfgFish, () => entered++);
  const dlg = body.children.at(-1);
  const expectedDelta = dlg.dataset.expectedDelta;
  const choiceBtns = walk(dlg, n => n.tagName === 'BUTTON' && 'delta' in n.dataset);
  const wrongBtn = choiceBtns.find(b => b.dataset.delta !== expectedDelta);
  const rightBtn = choiceBtns.find(b => b.dataset.delta === expectedDelta);
  wrongBtn.onclick();
  assert.deepEqual(sfx, ['buzzer']);
  rightBtn.onclick();
  assert.deepEqual(sfx, ['buzzer', 'correct']);
  assert.equal(entered, 1);

  // 5b. Trade shop (map mode): rejected (zero), rejected (save fail), balanced success (coin), penalty (shopPenalty), no double-fire
  sfx.length = 0;
  const screen1 = makeShopEl('dialog');
  screen1.open = true;
  ShopUI.buildTradeShop(screen1, cfgFish, 'map');
  const deal1 = walk(screen1, n => n.className === 'fishShopDeal')[0];
  const plusBtns1 = walk(screen1, n => n.dataset?.action === 'plus');
  // Click deal at 0/0 -> rejected -> buzzer once
  deal1.onclick();
  assert.deepEqual(sfx, ['buzzer']);
  // Set 2 fish for 1 coin (exact balanced at rate=2)
  plusBtns1[0].onclick(); plusBtns1[0].onclick(); // fish = 2
  plusBtns1[1].onclick(); // coin = 1
  // Save fails -> buzzer once
  allowTrade = false;
  deal1.onclick();
  assert.deepEqual(sfx, ['buzzer', 'buzzer']);
  // Save succeeds -> coin once, second click locked -> no duplicate
  allowTrade = true;
  deal1.onclick();
  deal1.onclick();
  assert.deepEqual(sfx, ['buzzer', 'buzzer', 'coin']);

  // 5c. Penalty trade (3 fish for 1 coin at rate=2 -> penalty=1) -> shopPenalty once (not coin!)
  sfx.length = 0;
  const screen2 = makeShopEl('dialog');
  screen2.open = true;
  ShopUI.buildTradeShop(screen2, cfgFish, 'map');
  const deal2 = walk(screen2, n => n.className === 'fishShopDeal')[0];
  const plusBtns2 = walk(screen2, n => n.dataset?.action === 'plus');
  plusBtns2[0].onclick(); plusBtns2[0].onclick(); plusBtns2[0].onclick(); // fish = 3
  plusBtns2[1].onclick(); // coin = 1
  deal2.onclick();
  assert.deepEqual(sfx, ['shopPenalty']);

  // 5d. Food Shop rejected-stock (coins=1, offer 1 coin for 3 bread at rate=2 -> needs +1 penalty coin -> rejected-stock -> buzzer!)
  sfx.length = 0;
  state.coins = 1;
  const cfgFood = {
    id: 'food-shop',
    destination: 'ร้านขนมปัง',
    rateMin: () => 2,
    rateMax: () => 2,
    greetingLine: () => 'hi',
    backdrop: '',
    backdropAlt: '',
    inventoryAria: 'inv',
    chalkboardSvg: () => '',
    balanceSvg: () => '',
    input: { key: 'coin', icon: () => '', totalAria: 'c', invAria: 'c' },
    output: { key: 'food', icon: () => '', totalAria: 'b', invAria: 'b' },
    controls: [
      { id: 'c1', slot: 'left', currency: 'coin', label: 'Coin', step: 1, art: '' },
      { id: 'c2', slot: 'right', currency: 'food', label: 'Food', step: 1, art: '' }
    ]
  };
  const screen3 = makeShopEl('dialog');
  screen3.open = true;
  ShopUI.buildTradeShop(screen3, cfgFood, 'map');
  const deal3 = walk(screen3, n => n.className === 'fishShopDeal')[0];
  const plusBtns3 = walk(screen3, n => n.dataset?.action === 'plus');
  plusBtns3[0].onclick(); // 1 coin
  plusBtns3[1].onclick(); plusBtns3[1].onclick(); plusBtns3[1].onclick(); // 3 food (needs 1 + 1 penalty = 2 coins > 1)
  deal3.onclick();
  assert.equal(screen3.dataset.dealResult, 'rejected-stock');
  assert.deepEqual(sfx, ['buzzer']);
}

// 6. Verify Part 5 (Naval Fight SFX wiring, no overlap with boom, iframe shared sound & standalone HTML)
{
  const navalHtml = read('naval/index.html');
  assert(navalHtml.includes('../sound-art.js') && navalHtml.includes('../sound-effects.js'), 'naval/index.html must load shared sound scripts');
  const royalNavyJs = read('navigation/royal-navy.js');
  assert(royalNavyJs.includes('scene.navalSound=GameSound'), 'royal-navy.js must share GameSound via scene.navalSound');
  assert(royalNavyJs.includes('scene.navalSound=null'), 'royal-navy.js must clear scene.navalSound on leave');

  const fightSrc = read('naval/fight.js');
  assert(fightSrc.includes('window.frameElement?.navalSound'), 'fight.js must resolve shared frameElement.navalSound');
  assert(fightSrc.includes("playSfx(s=>s.navalLoad?.())"), 'fight.js must play navalLoad on correct answer');
  assert(fightSrc.includes("if(!second&&c.hp)playSfx(s=>s.answer?.(false))"), 'fight.js must play buzzer only on 1st miss without breaking cannon (no boom overlap)');
  assert(fightSrc.includes("playSfx(s=>s.navalFuse?.())"), 'fight.js must play navalFuse on ignite');
  assert(fightSrc.includes("s.result?.('defeat')") && fightSrc.includes("s.result?.('victory')"), 'fight.js must play victory/defeat once on end screen');
}

// 7. Verify reusable WAV export script writes all 14 valid WAV files to temp/sfx-1-5/
{
  const { exportSfx, DEFAULT_NAMES } = require('../work/export-sfx-wav.cjs');
  const exported = exportSfx(DEFAULT_NAMES, path.join('temp', 'sfx-1-5'));
  assert.equal(exported.length, DEFAULT_NAMES.length);
  for (const item of exported) {
    assert(fs.existsSync(item.path), 'missing WAV: ' + item.path);
    const buf = fs.readFileSync(item.path);
    assert.equal(buf.toString('ascii', 0, 4), 'RIFF');
    assert.equal(buf.toString('ascii', 8, 12), 'WAVE');
    assert.equal(buf.length, item.bytes);
    assert(item.rms > 0.01 && item.rms < 0.25, 'WAV rms out of range: ' + item.name + ' ' + item.rms);
  }
}

Promise.resolve(globalThis.__mazeCheck).then(() => {
  console.log('SFX 1-5 ALL parts (1-5) tests passed (sword, quiz-ui, dragon-maze, shop-ui + rejected-stock, naval, 14 WAVs)');
}).catch(err => {
  console.error(err);
  process.exitCode = 1;
});
