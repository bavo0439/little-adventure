const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const read = f => fs.readFileSync(path.join('outputs', 'paper-craft', f), 'utf8');

// 1. Verify SoundArt + GameSound new methods for items 6-8 (cannonRepair, spyglassFind, coinTick)
{
  const buffers = [];
  const played = [];
  class AudioContext {
    constructor() { this.state = 'running'; this.currentTime = 0; }
    resume() { return Promise.resolve(); }
    createBuffer(n, length) { const d = new Float32Array(length); buffers.push(d); return { getChannelData: () => d }; }
    createBufferSource() { return { connect() {}, disconnect() {}, start() { played.push(this); }, stop() {} }; }
    createGain() { return { connect() {}, disconnect() {}, gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} } }; }
  }
  const ctx = vm.createContext({ document: { hidden: false, addEventListener() {} }, AudioContext });
  const GameSound = vm.runInContext(read('sound-art.js') + '\n' + read('sound-effects.js') + ';GameSound', ctx);
  for (const name of ['cannonRepair', 'spyglassFind', 'coinTick']) {
    assert.equal(typeof GameSound[name], 'function', 'missing GameSound.' + name);
    GameSound[name]();
  }
  assert.equal(buffers.length, 3);
  assert.equal(played.length, 3);
  for (const data of buffers) {
    const rms = Math.sqrt(data.reduce((s, x) => s + x * x, 0) / data.length);
    assert(rms > 0.01 && rms < 0.25, 'RMS out of range: ' + rms);
    assert(data.every(x => Number.isFinite(x) && Math.abs(x) < 1));
  }
}

// 2. Item 6: ui/cannon-repair.js — hammer clang on success, buzzer on failure, shared navalSound in iframe
{
  const calls = [];
  const els = {};
  function makeEl(id) {
    return (els[id] ??= {
      id, textContent: '', innerHTML: '', hidden: false, disabled: false, open: false,
      dataset: {},
      replaceChildren() {}, append() {}, querySelector() { return { textContent: '' }; },
      showModal() { this.open = true; }, close() { this.open = false; }
    });
  }
  const ctx = vm.createContext({
    document: {
      getElementById: id => makeEl(id),
      createElement: () => makeEl('tmp_' + Math.random()),
      body: { append() {} }
    },
    window: {
      frameElement: {
        navalSound: {
          cannonRepair: () => calls.push('cannonRepair'),
          answer: ok => calls.push(ok ? 'correct' : 'buzzer')
        }
      }
    }
  });
  const CannonRepair = vm.runInContext(read('ui/cannon-repair.js') + ';CannonRepair', ctx);

  // Repair fails -> buzzer
  CannonRepair.open({
    info: { cannons: [0, 100, 100], cost: 5, coins: 10 },
    onRepair: () => ({ ok: false, reason: 'insufficient', coins: 2 })
  });
  els.confirmRepairBtn.onclick();
  assert.deepEqual(calls, ['buzzer']);

  // Close & reopen -> repair succeeds -> cannonRepair once
  els.skipRepairBtn.onclick();
  CannonRepair.open({
    info: { cannons: [0, 100, 100], cost: 5, coins: 10 },
    onRepair: () => ({ ok: true, coins: 5 })
  });
  els.confirmRepairBtn.onclick();
  assert.deepEqual(calls, ['buzzer', 'cannonRepair']);
}

// 3. Item 7: navigation/spyglass.js — spyglassFind plays ONLY on first barrel discovery (scopeStatus === 'ready')
{
  const calls = [];
  const btn = { hidden: false, classList: { toggle() {} } };
  const label = { textContent: '' };
  let scopeVal = 'far';
  const state = { bx: 100, by: 200, barrelRevealed: false, seen: [] };
  const ctx = vm.createContext({
    $: id => (id === 'spyglass' ? btn : label),
    Fishing: { update() {} },
    FreeSail: { active: false },
    PirateNavigation: { scopeRange: () => scopeVal },
    SeaFog: { reveal() {} },
    GameSound: { spyglassFind: () => calls.push('spyglassFind') },
    state,
    clearLine: () => true,
    zoom: false,
    camera() {},
    hint() {},
    speak() {},
    save() {},
    pausePlay() {}
  });
  vm.runInContext(read('navigation/spyglass.js'), ctx);

  // Out of range -> no spyglassFind
  btn.onclick();
  assert.deepEqual(calls, []);

  // In range (first discovery) -> spyglassFind once
  scopeVal = 'ready';
  btn.onclick();
  assert.equal(state.barrelRevealed, true);
  assert.deepEqual(calls, ['spyglassFind']);

  // Already found -> no duplicate spyglassFind
  scopeVal = 'found';
  btn.onclick();
  assert.deepEqual(calls, ['spyglassFind']);
}

// 4. Item 8a: merchant-raid/animation.js playCountUp -> throttled coinTick + coin reward on finish (no overlap)
{
  const sfx = [];
  const rafs = [];
  let now = 0;
  const animApi = require('../outputs/paper-craft/minigames/merchant-raid/animation.js');
  const animator = animApi.createAnimator({
    sound: {
      coinTick: () => sfx.push('coinTick'),
      coin: () => sfx.push('coin')
    },
    soundSource: 'frame',
    reducedMotion: false,
    win: {
      requestAnimationFrame: fn => { rafs.push(fn); return rafs.length; },
      cancelAnimationFrame() {}
    },
    doc: { hidden: false }
  });
  const vals = [];
  const t0 = performance.now();
  animator.playCountUp(10, v => vals.push(v), 300);
  // Step through frames at +100ms, +200ms, +350ms
  rafs.shift()(t0 + 100);
  rafs.shift()(t0 + 200);
  rafs.shift()(t0 + 350);
  assert(vals.at(-1) === 10);
  assert(sfx.includes('coinTick'), 'expected coinTick during count-up');
  assert.equal(sfx.filter(x => x === 'coin').length, 1, 'expected coin reward once at end');
  assert.equal(sfx.at(-1), 'coin', 'coin reward must fire at completion');
  animator.destroy();
}

// 5. Item 8b: merchant-raid/chase.js uses shared frameElement.raidSound + victory/defeat + stopMusic
{
  const chaseSrc = read('minigames/merchant-raid/chase.js');
  assert(chaseSrc.includes('window.frameElement.raidSound'), 'chase.js must resolve shared raidSound');
  assert(chaseSrc.includes("playSfx(s => s.result?.('victory'))"), 'chase.js must play victory when caught');
  assert(chaseSrc.includes("playSfx(s => s.result?.('defeat'))"), 'chase.js must play defeat on timeout/escape');
  assert(chaseSrc.includes("playSfx(s => s.stopMusic?.())"), 'chase.js must stopMusic when opening raid');
}

// 6. Item 9: gameplay/fishing-game.js — fishBite on bite + fishEscape on escaped/empty (not on caught)
{
  const fishSrc = read('gameplay/fishing-game.js');
  assert(fishSrc.includes('sceneCue(GameSound.fishBite)'), 'fishing-game.js must play fishBite when fish bites');
  assert.equal((fishSrc.match(/GameSound\.fishEscape\(\)/g) || []).length, 2, 'fishing-game.js must play fishEscape on empty and escaped');
}

// 7. Item 10: minigames/treasure-dive/scene.js — boardShip plays diveBoard (no duplicate coin/victory)
{
  const diveSrc = read('minigames/treasure-dive/scene.js');
  assert(diveSrc.includes('GameSound.diveBoard();'), 'treasure-dive/scene.js boardShip must play diveBoard');
  assert(!diveSrc.includes('GameSound.coin(') && !diveSrc.includes("GameSound.result('victory')"), 'treasure-dive iframe must not duplicate map reward sound');
}

// 8. Item 11: gameplay/rewards.js — award() plays milestone ONLY on milestone stars (10, 25, 50, 100, 200, 300)
{
  const calls = [];
  const state = { stars: 9, crew: { enabled: {} } };
  const ctx = vm.createContext({
    state,
    document: { body: { classList: { toggle() {} } } },
    GameSound: { milestone: () => calls.push('milestone') }
  });
  vm.runInNewContext(read('gameplay/rewards.js'), ctx);
  // 9 -> 10 (milestone!)
  const m10 = ctx.award();
  assert(m10.includes('ปลดล็อก'));
  assert.deepEqual(calls, ['milestone']);
  // 10 -> 11 (normal star, no milestone)
  const m11 = ctx.award();
  assert.equal(m11, '');
  assert.deepEqual(calls, ['milestone']);
}

// 9. Item 12: battle/fire-fight.js — soft timerTick on last DragonConfig.warnSeconds (3,2,1), stops on answer/end, never overlaps explosion
{
  const dragonCfg = vm.runInNewContext(read('battle/config.js') + ';DragonConfig', {});
  assert.equal(dragonCfg.warnSeconds, 3);
  const raidCfg = require('../outputs/paper-craft/minigames/merchant-raid/config.js');
  assert.equal(raidCfg.DEFAULT_CONFIG.animation.countTickMinMs, 90);

  const events = [];
  let now = 1000;
  let rafFn = null;
  let nextTimeout = null;
  const choiceBtns = [];
  function makeNode() {
    return {
      style: {},
      textContent: '',
      innerHTML: '',
      hidden: false,
      disabled: false,
      offsetWidth: 100,
      offsetHeight: 100,
      offsetLeft: 200,
      offsetTop: 200,
      firstElementChild: { offsetWidth: 40 },
      children: choiceBtns,
      classList: { add() {}, remove() {} },
      setAttribute() {},
      replaceChildren() { choiceBtns.length = 0; },
      append(c) { choiceBtns.push(c); },
      querySelector() { return makeNode(); },
      querySelectorAll() { return []; },
      close() {}
    };
  }
  const nodes = { lives: { children: Array.from({ length: 3 }, () => ({ classList: { add() {} } })), ariaLabel: '' } };
  const get = id => (nodes[id] ??= makeNode());
  const ctx = vm.createContext({
    $: get,
    performance: { now: () => now },
    requestAnimationFrame: fn => { rafFn = fn; return 1; },
    cancelAnimationFrame: () => { rafFn = null; },
    setTimeout: fn => { nextTimeout = fn; return 1; },
    clearTimeout: () => { nextTimeout = null; },
    document: { createElement: () => makeNode() },
    DragonConfig: dragonCfg,
    BattleEffects: { attach() {}, swing() {} },
    FireArt: { heart: '', row: () => '' },
    BigIsland: { showDefeat() {} },
    levels: { normal: { max: 3 } },
    state: { difficulty: 'normal', life: 3, dragonHP: 2 },
    nodes: [makeNode()],
    save() {},
    hint() {},
    labelAction() {},
    GameSound: {
      flame: () => events.push('flame'),
      slash: () => events.push('slash'),
      explosion: () => events.push('explosion'),
      timerTick: () => events.push('timerTick'),
      answer: ok => events.push(ok ? 'correct' : 'buzzer'),
      result: n => events.push('result:' + n)
    },
    FireMath: {
      question: () => ({ ms: 6000, answer: 5, choices: [4, 5], tokens: ['2', '+', '3'] }),
      round: (q, start) => ({
        end: start + q.ms,
        resolve: (v, t) => (v === null ? 'timeout' : v === q.answer ? 'hit' : 'retry')
      })
    }
  });
  const FireFight = vm.runInNewContext(read('battle/fire-fight.js') + ';FireFight', ctx);
  FireFight.start();
  nextTimeout(); // launches first question at now=1000, end=7000
  assert.deepEqual(events, ['flame']);

  // At t=3500 (left=4s): no tick
  now = 3500; rafFn();
  assert.deepEqual(events, ['flame']);

  // At t=4100 (left=3s) -> tick once; t=4500 (still left=3s) -> no duplicate tick
  now = 4100; rafFn();
  now = 4500; rafFn();
  assert.deepEqual(events, ['flame', 'timerTick']);

  // At t=5100 (left=2s) -> tick; t=6100 (left=1s) -> tick
  now = 5100; rafFn();
  now = 6100; rafFn();
  assert.deepEqual(events, ['flame', 'timerTick', 'timerTick', 'timerTick']);

  // At t=7000 (timeout) -> explosion only, NO 4th timerTick overlapping explosion!
  now = 7000; rafFn();
  assert.deepEqual(events, ['flame', 'timerTick', 'timerTick', 'timerTick', 'explosion']);
  assert.equal(rafFn, null, 'ticking must stop after timeout');

  // Next question: answering at left=3s stops ticking immediately
  events.length = 0;
  now = 10000;
  nextTimeout(); // launches at 10000, end=16000
  now = 13100; rafFn(); // left=3 -> 1 tick
  const rightBtn = choiceBtns.find(b => b.textContent === 5);
  rightBtn.onclick();
  assert.deepEqual(events, ['flame', 'timerTick', 'slash']);
  assert.equal(rafFn, null, 'ticking must stop immediately on answer');
}

// 10. Export ALL WAVs for items 6-12 into temp/sfx-6-12/ (keeping temp/sfx-1-5/ untouched)
{
  const { exportSfx } = require('../work/export-sfx-wav.cjs');
  const names612 = [
    'cannonRepair', 'buzzer', 'spyglassFind', 'coinTick', 'coin', 'victory', 'defeat',
    'fishBite', 'fishEscape', 'diveBoard', 'milestone', 'timerTick'
  ];
  const exported = exportSfx(names612, path.join('temp', 'sfx-6-12'));
  assert.equal(exported.length, names612.length);
  for (const item of exported) {
    assert(fs.existsSync(item.path), 'missing WAV: ' + item.path);
    const buf = fs.readFileSync(item.path);
    assert.equal(buf.toString('ascii', 0, 4), 'RIFF');
    assert.equal(buf.toString('ascii', 8, 12), 'WAVE');
    assert(item.rms > 0.01 && item.rms < 0.25, 'WAV rms out of range: ' + item.name + ' ' + item.rms);
  }
  // Verify temp/sfx-1-5/ is still intact
  assert(fs.existsSync(path.join('temp', 'sfx-1-5', 'sword.wav')), 'temp/sfx-1-5 must remain untouched');
}

console.log('SFX 6-12 ALL parts (items 6-12) tests passed (cannonRepair, spyglassFind, merchant-raid, chase, fishing, diveBoard, milestone, fire-fight timerTick, 12 WAVs)');
