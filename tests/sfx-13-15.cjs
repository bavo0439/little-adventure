const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const read = f => fs.readFileSync(path.join('outputs', 'paper-craft', f), 'utf8');

// 1. Verify SoundArt + GameSound new methods for items 13-14 (uiTap, quizStamp)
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
  for (const name of ['uiTap', 'quizStamp', 'shipBell', 'navyHorn']) {
    assert.equal(typeof GameSound[name], 'function', 'missing GameSound.' + name);
    GameSound[name]();
  }
  assert.equal(buffers.length, 4);
  assert.equal(played.length, 4);
  for (const data of buffers) {
    const rms = Math.sqrt(data.reduce((s, x) => s + x * x, 0) / data.length);
    assert(rms > 0.01 && rms < 0.25, 'RMS out of range: ' + rms);
    assert(data.every(x => Number.isFinite(x) && Math.abs(x) < 1));
  }
}

// 2. Item 13: ui/dialog.js — uiTap on menuBack and box actions; silent when Advanced.active
{
  const calls = [];
  const buttons = [];
  function makeEl(tag) {
    return {
      tagName: tag.toUpperCase(),
      children: [],
      className: '',
      textContent: '',
      open: false,
      scrollTop: 0,
      classList: { remove() {}, add() {} },
      append(...xs) { this.children.push(...xs); },
      prepend(...xs) { this.children.unshift(...xs); },
      replaceChildren() { this.children = []; buttons.length = 0; },
      showModal() { this.open = true; },
      close() { this.open = false; }
    };
  }
  const gate = makeEl('dialog');
  const Advanced = { active: false };
  const ctx = vm.createContext({
    document: {
      createElement(tag) {
        const el = makeEl(tag);
        if (tag === 'button') buttons.push(el);
        return el;
      }
    },
    gate,
    Advanced,
    GameSound: { uiTap: () => calls.push('uiTap') },
    labelAction(b, l) { b.textContent = l; },
    hush() {},
    clearTimeout() {},
    memoryTimer: null,
    CurrencyTrading: { openFoodFromMap() {} },
    CurrencyIcons: { breadIconSvg: () => '' }
  });
  vm.runInContext(read('ui/dialog.js'), ctx);

  // Normal mode: box action and menuBack play uiTap
  ctx.box('สวัสดี', [['ตกลง', () => calls.push('ok')]]);
  buttons[0].onclick();
  assert.deepEqual(calls, ['uiTap', 'ok']);

  calls.length = 0;
  const back = ctx.menuBack(() => calls.push('back'));
  back.onclick();
  assert.deepEqual(calls, ['uiTap', 'back']);

  // Advanced test tool mode: silent!
  calls.length = 0;
  Advanced.active = true;
  ctx.box('ทดสอบ', [['ตกลง', () => calls.push('ok')]]);
  buttons[0].onclick();
  const back2 = ctx.menuBack(() => calls.push('back'));
  back2.onclick();
  assert.deepEqual(calls, ['ok', 'back']);

  // Verify main.js wires playUiTap on cards, reset, again — NOT on hurt (zoom) or advancedMenu
  const mainSrc = read('main.js');
  assert(mainSrc.includes('cards.onclick=()=>{\n playUiTap();'), 'cards.onclick must play uiTap');
  assert(mainSrc.includes("$('reset').onclick=()=>{playUiTap();"), 'reset must play uiTap');
  assert(mainSrc.includes("$('again').onclick=()=>{playUiTap();"), 'again must play uiTap');
  assert(mainSrc.includes("$('hurt').onclick=()=>{zoom=!zoom;camera()};"), 'zoom button hurt must stay silent');
  assert(mainSrc.includes("$('advancedMenu').onclick=()=>{pausePlay();Advanced.open('map')};"), 'advancedMenu must stay silent');
}

// 3. Item 14: ui/quiz-ui.js — quizStamp ONLY on actual selection/mark placement, silent during reading/TTS/replay/Advanced, answer(ok) preserved
{
  function makeEl(tag) {
    return {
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
      setPointerCapture() {},
      before() {},
      after() {},
      querySelector() { return null; },
      remove() {}
    };
  }

  const events = [];
  const gate = Object.assign(makeEl('dialog'), { open: false, close() { this.open = false; }, showModal() { this.open = true; } });
  const buttons = [];
  let elementAtPoint = null;
  let readingDone = null;
  const Advanced = { active: false };

  const ctx = vm.createContext({
    document: { createElement: makeEl, elementFromPoint: () => elementAtPoint },
    gate,
    Advanced,
    state: { difficulty: 'easy' },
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
    GameSound: {
      quizStamp: () => events.push('quizStamp'),
      answer: ok => events.push('answer:' + ok),
      uiTap: () => events.push('uiTap')
    },
    shuffle: arr => arr.slice(),
    save() {},
    hush() {},
    speak(_p, _c, _f, done) { readingDone = done; },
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
  vm.runInNewContext(read('ui/quiz-ui.js'), ctx);

  const q = { id: 'q1', skill: 'logic', level: 1, q: 'ข้อใดถูก?', a: ['A', 'B', 'C', 'D'], k: 0 };
  ctx.quiz(q, 'หีบ', () => {}, '◯', { count: 0 });
  const replayBtn = buttons.find(b => b.textContent === 'ฟังซ้ำ');
  const markO = buttons.find(b => b.textContent === '◯');
  const markX = buttons.find(b => b.textContent === '✕');
  const choiceBtns = buttons.filter(b => b.textContent === '' && b.children.some(c => c.className === 'choiceLetter'));
  const submitBtn = buttons.find(b => b.textContent === 'ตรวจคำตอบ');

  // While TTS reading === true: tapping mark/choice stays silent so TTS is never disturbed
  markO.onclick();
  choiceBtns[0].onclick();
  assert.deepEqual(events, []);

  // Finish reading
  readingDone(true);

  // Tapping already-selected markO -> silent (no change)
  markO.onclick();
  assert.deepEqual(events, []);

  // Pointerdown + click on markX -> plays quizStamp ONCE (no double sound from pointerdown + click!)
  markX.onpointerdown({ isPrimary: true, pointerId: 1, clientX: 10, clientY: 10 });
  markX.onclick();
  assert.deepEqual(events, ['quizStamp']);

  // Drag-drop markX onto choiceBtns[1] -> plays quizStamp once; dropping on same choice again -> silent
  elementAtPoint = choiceBtns[1];
  markX.onpointerup({ clientX: 20, clientY: 20 });
  markX.onpointerup({ clientX: 20, clientY: 20 });
  assert.deepEqual(events, ['quizStamp', 'quizStamp']);

  // Clicking choiceBtns[0] -> plays quizStamp once; clicking choiceBtns[0] again -> silent
  choiceBtns[0].onclick();
  choiceBtns[0].onclick();
  assert.deepEqual(events, ['quizStamp', 'quizStamp', 'quizStamp']);

  // Replay button stays silent
  replayBtn.onclick();
  readingDone(true);
  assert.deepEqual(events, ['quizStamp', 'quizStamp', 'quizStamp']);

  // Submit still plays answer(ok) without uiTap/quizStamp overlap
  submitBtn.onclick();
  assert.deepEqual(events, ['quizStamp', 'quizStamp', 'quizStamp', 'answer:false']);
}

// 4. Item 15: art/merchant-ship.js (shipBell once on openRaid) & navigation/royal-navy.js (navyHorn once on clash)
//    No uiTap overlap, plays even from Advanced, does not repeat on phase switch/cancel, keeps fishing/dive cues intact.
{
  const merchantSrc = read('art/merchant-ship.js');
  assert.equal((merchantSrc.match(/GameSound\.shipBell\?\.\(\)/g) || []).length, 1, 'shipBell must fire only once in openRaid');
  assert(!merchantSrc.includes('playUiTap'), 'merchantRaidBtn must not overlap with uiTap');

  const navySrc = read('navigation/royal-navy.js');
  assert.equal((navySrc.match(/GameSound\.navyHorn\?\.\(\)/g) || []).length, 1, 'navyHorn must fire only once in clash');
  assert(!navySrc.includes('playUiTap'), 'royal-navy clash must not overlap with uiTap');

  // Verify fishing & dive entry cues remain untouched
  assert(read('gameplay/fishing-game.js').includes('sceneCue(GameSound.fishEntry)'), 'fishing fishEntry cue must remain');
  assert(read('minigames/treasure-dive/scene.js').includes('GameSound.hookSplash();'), 'treasure-dive hookSplash cue must remain');
}

// 5. Export ALL WAVs for items 13-15 into temp/sfx-13-15/ (keeping temp/sfx-1-5/ and temp/sfx-6-12/ untouched)
{
  const { exportSfx } = require('../work/export-sfx-wav.cjs');
  const names1315 = ['uiTap', 'quizStamp', 'shipBell', 'navyHorn'];
  const exported = exportSfx(names1315, path.join('temp', 'sfx-13-15'));
  assert.equal(exported.length, names1315.length);
  for (const item of exported) {
    assert(fs.existsSync(item.path), 'missing WAV: ' + item.path);
    const buf = fs.readFileSync(item.path);
    assert.equal(buf.toString('ascii', 0, 4), 'RIFF');
    assert.equal(buf.toString('ascii', 8, 12), 'WAVE');
    assert(item.rms > 0.01 && item.rms < 0.25, 'WAV rms out of range: ' + item.name + ' ' + item.rms);
  }
  assert(fs.existsSync(path.join('temp', 'sfx-1-5', 'sword.wav')), 'temp/sfx-1-5 must remain untouched');
  assert(fs.existsSync(path.join('temp', 'sfx-6-12', 'cannonRepair.wav')), 'temp/sfx-6-12 must remain untouched');
}

console.log('SFX 13-15 ALL parts (items 13-15) tests passed (uiTap, quizStamp, shipBell, navyHorn, 4 WAVs)');
