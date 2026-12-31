const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const read = f => fs.readFileSync(path.join('outputs', 'paper-craft', f), 'utf8');

const ADJUSTED_18 = [
  'hookSplash', 'navalFuse', 'diveBoard', 'buzzer',
  'fishEntry', 'shipBell', 'shopPenalty',
  'cannonRepair', 'navyHorn', 'correct',
  'mazeBump', 'mazeDeadEnd', 'castWhistle', 'fishEscape', 'defeat',
  'spyglassFind', 'timerTick', 'mazeReset'
];

// 1. Verify SoundMixConfig in audio/config.js matches the 18 adjusted sounds and standalone fallback matches
{
  const cfgCtx = vm.createContext({});
  vm.runInContext(read('audio/config.js'), cfgCtx);
  const SoundMixConfig = vm.runInContext('SoundMixConfig', cfgCtx);
  assert.deepEqual(Object.keys(SoundMixConfig.trimDb).sort(), [...ADJUSTED_18].sort());
  assert.equal(SoundMixConfig.trimDb.correctAnswer, undefined);
  assert.equal(SoundMixConfig.trimDb.wrongAnswer, undefined);

  // Render with audio/config.js loaded; verify no duplicate trim table in sound-art.js
  assert(!read('sound-art.js').includes('fallbackTrimDb'), 'sound-art.js must not duplicate trimDb table');
  const artWithCfg = vm.runInNewContext(read('audio/config.js') + '\n' + read('sound-art.js') + ';SoundArt', {});
  for (const name of ['defeat', 'correct', 'buzzer', 'timerTick', 'spyglassFind', 'shipBell', 'navyHorn', 'correctAnswer', 'wrongAnswer']) {
    const a = artWithCfg.render(name);
    assert(a.length > 0 && a.every(x => Number.isFinite(x) && Math.abs(x) < 1), 'clip/NaN in ' + name);
  }
  // Standalone HTML pages must load audio/config.js before sound-art.js
  for (const page of ['minigames/dragon-maze.html', 'minigames/treasure-dive.html', 'naval/index.html']) {
    const html = read(page);
    const iCfg = html.indexOf('../audio/config.js');
    const iArt = html.indexOf('../sound-art.js');
    assert(iCfg >= 0 && iArt > iCfg, page + ' must load ../audio/config.js before ../sound-art.js');
  }
}

// 2. Verify transparent WaveShaperNode ceiling limiter (no auto-makeup gain) + 2-mode ducking bus + output() + playAt()
{
  const connections = [];
  const gainTargets = [];
  const starts = [];
  let shaperNode = null;
  class AudioContext {
    constructor() {
      this.state = 'running';
      this.currentTime = 1.5;
      this.destination = { kind: 'destination' };
    }
    resume() { return Promise.resolve(); }
    createBuffer(n, length) { const d = new Float32Array(length); return { getChannelData: () => d }; }
    createBufferSource() {
      return {
        connect(dest) { connections.push(['source', dest.kind || 'node']); },
        disconnect() {},
        start(t) { starts.push(t); },
        stop() {}
      };
    }
    createGain() {
      const node = {
        kind: 'gain',
        gain: {
          setValueAtTime(v, t) { gainTargets.push(['set', v, t]); },
          linearRampToValueAtTime() {},
          setTargetAtTime(v, t, tau) { gainTargets.push(['target', v, t, tau]); },
          cancelScheduledValues() {}
        },
        connect(dest) { connections.push(['gain', dest.kind || 'node']); return dest; },
        disconnect() {}
      };
      return node;
    }
    createWaveShaper() {
      shaperNode = {
        kind: 'limiter',
        curve: null,
        oversample: 'none',
        connect(dest) { connections.push(['limiter', dest.kind || 'node']); return dest; }
      };
      return shaperNode;
    }
  }
  const ctx = vm.createContext({ document: { hidden: false, addEventListener() {} }, AudioContext });
  const GameSound = vm.runInContext(
    read('audio/config.js') + '\n' + read('sound-art.js') + '\n' + read('sound-effects.js') + ';GameSound',
    ctx
  );

  const bus = GameSound.output();
  assert.equal(bus.kind, 'gain', 'output() must return master duckGain node');
  assert(shaperNode && ArrayBuffer.isView(shaperNode.curve) && shaperNode.curve.length === 2048);
  // Transparent 1:1 below knee (0.85): check x = 0.5 -> y = 0.5 (zero makeup gain!)
  const midIdx = Math.round(((0.5 + 1) / 2) * (shaperNode.curve.length - 1));
  const midX = (midIdx * 2) / (shaperNode.curve.length - 1) - 1;
  assert(Math.abs(shaperNode.curve[midIdx] - midX) < 1e-6, 'WaveShaper must be linear 1:1 below knee');
  // Strict peak ceiling <= 0.98 at full scale
  assert(Math.abs(shaperNode.curve[0]) <= 0.98 && Math.abs(shaperNode.curve.at(-1)) <= 0.98, 'WaveShaper must cap peak <= 0.98');
  assert(connections.some(([a, b]) => a === 'gain' && b === 'limiter'), 'duckGain must connect to limiter');
  assert(connections.some(([a, b]) => a === 'limiter' && b === 'destination'), 'limiter must connect to destination');

  // General TTS ducking (-10 dB = 0.316) -> Question TTS mute (0.0001) -> Off (1.0)
  assert.equal(GameSound.isDucked(), false);
  GameSound.setDucking('general');
  assert.equal(GameSound.duckMode(), 'general');
  assert.deepEqual(gainTargets.at(-1), ['target', 0.316, 1.5, 0.03]);
  GameSound.setDucking('question');
  assert.equal(GameSound.duckMode(), 'question');
  assert.deepEqual(gainTargets.at(-1), ['target', 0.0001, 1.5, 0.025]);
  GameSound.setDucking(false);
  assert.equal(GameSound.isDucked(), false);
  assert.deepEqual(gainTargets.at(-1), ['target', 1, 1.5, 0.12]);

  // Scheduled playback playAt(name, delaySec)
  GameSound.playAt('coin', 0.35);
  assert.equal(starts.at(-1), 1.85);

  // Queue timing checks: afterCorrectMs & afterChestAnswerMs > correctAnswer (1120ms)
  assert(GameSound.queueMs('afterCorrectMs') > 1120, 'afterCorrectMs must exceed correctAnswer 1120ms');
  assert(GameSound.queueMs('afterChestAnswerMs') > 1120, 'afterChestAnswerMs must exceed correctAnswer 1120ms');
  assert(GameSound.queueMs('afterCoinMs') > 720, 'afterCoinMs must exceed coin 720ms');

  // Cancellable cue queue: setDucking('question') & stopMusic() must cancel stale queued callbacks
  let staleFired = 0;
  const timers = new Map();
  let nextId = 1;
  const qCtx = vm.createContext({
    document: { hidden: false, addEventListener() {} },
    AudioContext,
    setTimeout: (fn, ms) => { const id = nextId++; timers.set(id, { fn, ms }); return id; },
    clearTimeout: id => timers.delete(id)
  });
  const qSound = vm.runInContext(read('audio/config.js') + '\n' + read('sound-art.js') + '\n' + read('sound-effects.js') + ';GameSound', qCtx);
  qSound.scheduleCue(qSound.queueMs('afterCorrectMs'), () => staleFired++);
  assert.equal(timers.size, 1);
  qSound.setDucking('question'); // starting question reading cancels stale queued cues!
  assert.equal(timers.size, 0);
  qSound.scheduleCue(qSound.queueMs('afterMazeChestMs'), () => staleFired++);
  assert.equal(timers.size, 1);
  qSound.stopMusic();
  assert.equal(timers.size, 0);
  assert.equal(staleFired, 0);
}

// 2b. Verify audio/speech.js ducking (-10 dB) on speak / end / error / hush / speakAfter cancel
{
  const duckLog = [];
  const timers = new Map();
  let nextId = 1;
  let lastUtterance = null;
  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    resume() {},
    cancel() { this.speaking = false; },
    getVoices: () => [{ lang: 'th-TH', localService: true, name: 'Kanya' }],
    speak(u) { lastUtterance = u; this.speaking = true; }
  };
  const win = {
    navigator: { userAgent: 'Chrome', platform: 'Win32', maxTouchPoints: 0 },
    speechSynthesis: synth,
    SpeechSynthesisUtterance: class { constructor(t) { this.text = t; } }
  };
  const sCtx = vm.createContext({
    window: win,
    SpeechSynthesisUtterance: win.SpeechSynthesisUtterance,
    GameSound: { setDucking: active => duckLog.push(active) },
    setTimeout: (fn, ms) => { const id = nextId++; timers.set(id, { fn, ms }); return id; },
    clearTimeout: id => timers.delete(id)
  });
  vm.runInContext(read('audio/config.js') + '\n' + read('audio/speech.js'), sCtx);

  // Normal speak -> ducks 'general' -> onend -> ducks false
  sCtx.speak('สวัสดี');
  assert.equal(sCtx.isSpeaking(), true);
  assert.equal(duckLog.at(-1), 'general');
  lastUtterance.onstart?.();
  lastUtterance.onend();
  assert.equal(sCtx.isSpeaking(), false);
  assert.equal(duckLog.at(-1), false);

  // Question speak -> ducks 'question' -> onerror -> restores ducking false (never stuck!)
  duckLog.length = 0;
  sCtx.speak('คำถามทดสอบ', [], null, null, null, 'question');
  assert.equal(duckLog.at(-1), 'question');
  lastUtterance.onerror({ error: 'network' });
  assert.equal(sCtx.isSpeaking(), false);
  assert.equal(duckLog.at(-1), false);

  // speakAfter cancelled by hush() -> stale speech never fires
  let delayedFired = 0;
  sCtx.speakAfter(850, () => { delayedFired++; sCtx.speak('เก่า'); });
  assert.equal(timers.size, 1);
  sCtx.hush();
  assert.equal(timers.size, 0);
  assert.equal(delayedFired, 0);
  assert.equal(sCtx.isSpeaking(), false);
}

// 2c. Verify direction-encounter retry delay & compass gift cue cancellation + rewards milestone queue
{
  const events = [];
  const timers = new Map();
  let nextId = 1;
  const dialog = {
    open: false,
    innerHTML: '',
    append() {},
    showModal() { this.open = true; },
    close() { this.open = false; this.onclose?.(); }
  };
  const state = { difficulty: 'normal', life: 3, compasses: 0, n: 1, order: [0, 1], routes: [{}, { text: 'r' }], skyClues: ['moon', 'north'], stars: 9, crew: { enabled: {} } };
  const qSound = {
    coin: () => events.push('coin'),
    milestone: () => events.push('milestone'),
    queueMs: k => ({ afterWrongMs: 850, afterCorrectMs: 1150, afterCoinMs: 750 }[k] || 0),
    scheduleCue: (ms, fn) => {
      const id = nextId++;
      timers.set(id, { ms, fn });
      return () => timers.delete(id);
    }
  };
  const dCtx = vm.createContext({
    state,
    GameSound: qSound,
    PrizeCompass: { reward: '<svg/>', hint: () => '<svg/>' },
    $: id => (id === 'coinGift' ? dialog : { children: Array(5).fill({ classList: { add() {} } }) }),
    document: { createElement: () => ({ id: '', textContent: '' }), body: { classList: { toggle() {} } } },
    block() {},
    button() {},
    speak: () => events.push('speak'),
    hush: () => events.push('hush'),
    save() {},
    hint() {},
    guardian() {},
    gate: { querySelector: () => ({ before() {} }) },
    quiz() {},
    showLoss() {}
  });
  vm.runInContext([
    'core/random', 'core/currency-manager', 'gameplay/voyage-config',
    'gameplay/direction-engine', 'gameplay/voyage-clues',
    'gameplay/direction-encounter', 'gameplay/rewards'
  ].map(f => read(f + '.js')).join('\n'), dCtx);

  // Compass gift queues coin+speak (not same tick), and closing dialog cancels it cleanly
  dCtx.showCompassGift(() => events.push('disembark'));
  assert.deepEqual(events, []); // queued, not overlapping correctAnswer!
  assert.equal(timers.size, 1);
  dialog.close(); // close early -> cancels pending coin+speak
  assert.equal(timers.size, 0);
  assert.deepEqual(events, ['hush', 'disembark']);

  // Compass gift queues coin (1150ms), then speak (750ms after coin) — never simultaneous!
  events.length = 0;
  dCtx.showCompassGift(() => events.push('disembark'));
  const [[, tCoin]] = [...timers.entries()];
  assert.equal(tCoin.ms, 1150);
  timers.clear();
  tCoin.fn();
  assert.deepEqual(events, ['coin']);
  const [[, tSpeak]] = [...timers.entries()];
  assert.equal(tSpeak.ms, 750);
  timers.clear();
  tSpeak.fn();
  assert.deepEqual(events, ['coin', 'speak']);

  // Submitting answer in quiz-ui calls hush() BEFORE GameSound.answer(ok) so answer is never muted
  const quizSrc = read('ui/quiz-ui.js');
  assert(quizSrc.indexOf('hush();\n   if(typeof GameSound!==\'undefined\')GameSound.answer(ok);') > 0, 'quiz-ui must hush() before GameSound.answer(ok)');
  const shopSrc = read('ui/shop-ui.js');
  assert(shopSrc.includes("speak(q.question,[],null,null,null,'question')"), 'shop-ui direction gate must use question duckMode');

  // Rewards milestone queued after delay
  events.length = 0;
  dCtx.award(1150);
  assert.deepEqual(events, []);
  const [[, tm]] = [...timers.entries()];
  assert.equal(tm.ms, 1150);
  timers.clear();
  tm.fn();
  assert.deepEqual(events, ['milestone']);
}

// 3. Verify ChestSound, treasure-dive/scene.js, and naval/fight.js route through GameSound.output()
{
  assert(read('chest-sound.js').includes('GameSound.output?.()||audio.destination'), 'chest-sound.js must route through GameSound.output()');
  const diveSrc = read('minigames/treasure-dive/scene.js');
  assert.equal((diveSrc.match(/GameSound\.output\?\.\(\)\|\|ctx\.destination/g) || []).length, 3, 'treasure-dive inline audio must route through GameSound.output()');
  const fightSrc = read('naval/fight.js');
  assert(fightSrc.includes('shared?.output?.()||ctx.destination'), 'naval/fight.js boom() must route through shared output()');
}

// 4. Export all 18 adjusted WAVs into temp/sfx-balanced/ without touching earlier temp folders
{
  const { exportSfx } = require('../work/export-sfx-wav.cjs');
  const exported = exportSfx(ADJUSTED_18, path.join('temp', 'sfx-balanced'));
  assert.equal(exported.length, 18);
  for (const item of exported) {
    assert(fs.existsSync(item.path), 'missing WAV: ' + item.path);
    const buf = fs.readFileSync(item.path);
    assert.equal(buf.toString('ascii', 0, 4), 'RIFF');
    assert.equal(buf.toString('ascii', 8, 12), 'WAVE');
    assert(item.peak < 0.995, 'WAV clipping risk: ' + item.name + ' peak=' + item.peak);
  }
  // Verify exported WAV actually reflects SoundMixConfig.trimDb (e.g., timerTick +2 dB -> peak ~0.123 > untrimmed ~0.097)
  const timerWav = exported.find(e => e.name === 'timerTick');
  assert(timerWav.peak > 0.115 && timerWav.peak < 0.14, 'timerTick WAV must reflect +2 dB trim: ' + timerWav.peak);
  const fuseWav = exported.find(e => e.name === 'navalFuse');
  assert(fuseWav.peak < 0.34, 'navalFuse WAV must reflect -4.5 dB trim: ' + fuseWav.peak);
  assert(fs.existsSync(path.join('temp', 'sfx-1-5', 'sword.wav')));
  assert(fs.existsSync(path.join('temp', 'sfx-6-12', 'cannonRepair.wav')));
  assert(fs.existsSync(path.join('temp', 'sfx-13-15', 'shipBell.wav')));
}

console.log('SFX balance Part A+B tests passed (18 dB trims, master limiter, -10dB TTS ducking, cancellable cue queue, same AudioContext, 18 WAVs)');
