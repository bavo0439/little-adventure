const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const read = f => fs.readFileSync(path.join('outputs', 'paper-craft', f), 'utf8');

// 1. Verify SoundMixConfig.navySinking.boomPlan + 20 random draws (non-uniform, 4-5 booms, separate RNG, no machine-gun)
{
  assert(!read('sound-art.js').includes('sinkingBlasts'), 'sound-art.js must read navySinking config from SoundMixConfig');
  const SoundArt = vm.runInNewContext(
    read('naval/config.js') + '\n' + read('audio/config.js') + '\n' + read('sound-art.js') + ';SoundArt',
    {}
  );
  const cfgCtx = vm.createContext({});
  vm.runInContext(read('audio/config.js'), cfgCtx);
  const sinkCfg = vm.runInContext('SoundMixConfig.navySinking', cfgCtx);
  assert.equal(sinkCfg.blastEndSec, 4.2);
  assert.equal(sinkCfg.fireStartSec, 3.0);
  assert.equal(sinkCfg.waterStartSec, 5.0);
  assert.equal(sinkCfg.bubbleStartSec, 7.0);

  const signatures = new Set();
  for (let run = 0; run < 20; run++) {
    const blasts = SoundArt.sampleNavyBlasts(sinkCfg.boomPlan);
    assert(blasts.length >= 4 && blasts.length <= 5, 'expected 4-5 booms, got ' + blasts.length);
    assert.equal(blasts[0][0], 0, 'first boom must start at 0s');
    assert(blasts.at(-1)[0] <= sinkCfg.boomPlan.lastMaxSec + 0.01, 'last boom too late: ' + blasts.at(-1)[0]);
    const gaps = [];
    for (let i = 1; i < blasts.length; i++) gaps.push(blasts[i][0] - blasts[i - 1][0]);
    const minG = Math.min(...gaps), maxG = Math.max(...gaps);
    assert(minG >= sinkCfg.boomPlan.minGapSec - 0.02, 'gap too short (machine-gun risk): ' + minG);
    assert(maxG - minG >= sinkCfg.boomPlan.minSpreadSec - 0.02, 'gaps too uniform: ' + gaps.join(','));
    signatures.add(blasts.map(b => b[0]).join(','));
  }
  assert(signatures.size >= 10, 'boom timings must vary across battles, unique=' + signatures.size);

  const t0 = performance.now();
  const samples = SoundArt.render('navySinking');
  const renderMs = performance.now() - t0;
  const rate = SoundArt.rate;
  assert.equal(samples.length, 10 * rate, 'navySinking must match NavalConfig.sinkingMs (10s)');
  assert(samples.every(x => Number.isFinite(x) && Math.abs(x) < 1), 'navySinking must be finite and < 1');

  const bandRms = (s0, s1) => {
    const a = Math.floor(s0 * rate), b = Math.floor(s1 * rate);
    let sum = 0;
    for (let i = a; i < b; i++) sum += samples[i] * samples[i];
    return Math.sqrt(sum / Math.max(1, b - a));
  };
  const blastRms = bandRms(0, 3.0);
  const timberRms = bandRms(3.0, 5.0);
  const waterRms = bandRms(5.0, 7.5);
  const bubbleRms = bandRms(7.0, 9.6);
  let tailPeak = 0;
  for (let i = Math.floor(9.88 * rate); i < samples.length; i++) {
    const a = Math.abs(samples[i]);
    if (a > tailPeak) tailPeak = a;
  }
  assert(blastRms > 0.055 && blastRms < 0.25, 'blast phase RMS out of range: ' + blastRms);
  assert(timberRms > 0.02, 'timber crack & embers (3.0-5.0s) must be audible: ' + timberRms);
  assert(waterRms > 0.025 && waterRms < blastRms, 'heavy glugging water (5.0-7.5s) should sit below blast peak: ' + waterRms);
  assert(bubbleRms > 0.01 && bubbleRms < waterRms, 'clustered bubbles (7.0-9.6s) should decay naturally: ' + bubbleRms);
  assert(tailPeak < 0.001, 'tail 9.88-10.0s must be silent before victory jingle: ' + tailPeak);
  console.log(`navySinking render=${renderMs.toFixed(1)}ms, blastRms=${blastRms.toFixed(4)}, timberRms=${timberRms.toFixed(4)}, waterRms=${waterRms.toFixed(4)}, bubbleRms=${bubbleRms.toFixed(4)}, tailPeak=${tailPeak.toFixed(5)}`);
}

// 2. Verify fresh preload per battle vs same buffer on resume (never re-randomizes on resume!)
{
  const starts = [];
  const stops = [];
  const buffers = [];
  const doc = { hidden: false, addEventListener() {} };
  class AudioContext {
    constructor() { this.state = 'running'; this.currentTime = 2.0; this.destination = { kind: 'destination' }; }
    resume() { return Promise.resolve(); }
    createBuffer(n, length, sr) {
      const d = new Float32Array(length);
      const b = { id: buffers.length + 1, duration: length / sr, getChannelData: () => d };
      buffers.push(b);
      return b;
    }
    createBufferSource() {
      const src = {
        buffer: null,
        connect() {},
        disconnect() {},
        start(when, offset) { starts.push({ when, offset, bufferId: src.buffer?.id }); },
        stop(when) { stops.push(when); }
      };
      return src;
    }
    createGain() {
      return {
        connect() {},
        disconnect() {},
        gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} }
      };
    }
    createWaveShaper() { return { curve: null, oversample: 'none', connect() {} }; }
  }
  const ctx = vm.createContext({ document: doc, AudioContext });
  const GameSound = vm.runInContext(
    read('naval/config.js') + '\n' + read('audio/config.js') + '\n' + read('sound-art.js') + '\n' + read('sound-effects.js') + ';GameSound',
    ctx
  );

  // Battle 1: fresh preload -> buffer #1
  GameSound.preload('navySinking', true);
  assert.equal(buffers.length, 1);
  const clip1 = GameSound.playClip('navySinking', 0);
  assert.equal(starts.at(-1).bufferId, 1);

  // Hide -> stop -> resume at 4.2s -> MUST reuse buffer #1 (no re-randomization on resume!)
  clip1.stop();
  assert.equal(stops.length, 1);
  doc.hidden = true;
  assert.equal(GameSound.playClip('navySinking', 4.2), undefined, 'must not play while hidden');
  doc.hidden = false;
  const clip2 = GameSound.playClip('navySinking', 4.2);
  assert(clip2);
  assert.equal(buffers.length, 1, 'resume must NOT re-render navySinking');
  assert.deepEqual(starts.at(-1), { when: 2.0, offset: 4.2, bufferId: 1 });
  GameSound.stopClips();

  // Battle 2: fresh preload(true) -> generates new buffer #2 (never caches one pattern across battles!)
  GameSound.preload('navySinking', true);
  assert.equal(buffers.length, 2, 'new battle preload(true) must generate fresh random pattern');
  GameSound.playClip('navySinking', 0);
  assert.equal(starts.at(-1).bufferId, 2);
  GameSound.stopClips();
}

// 3. Verify naval/fight.js & navigation/royal-navy.js wiring
{
  const fightSrc = read('naval/fight.js');
  assert(fightSrc.includes("playSfx(s=>s.preload?.('navySinking',true))"), 'must fresh-preload navySinking per battle');
  assert(fightSrc.includes('prepareSinkingSound()'), 'must guard single fresh preload per battle');
  assert(fightSrc.includes('syncSinkingSound(now)'), 'must start navySinking at !wreckVisible');
  assert(fightSrc.includes('stopSinkingSound()'), 'must stop navySinking on finish/hide/leave');
  assert(fightSrc.includes("'visibilitychange'"), 'must handle visibilitychange hide/resync');
  assert(fightSrc.includes("'pagehide'"), 'must stop on pagehide');
  assert.equal((fightSrc.match(/\bboom\(/g) || []).length, 5, 'function def + 4 combat boom calls must remain intact');

  const royalNavySrc = read('navigation/royal-navy.js');
  assert(royalNavySrc.includes('scene.navalSound?.stopClips?.();'), 'royal-navy scene.leave must stop active clips');
}

// 4. Export Plan B comparison WAV and check the unchanged sections against the previous preview if present.
//    Verify 0-3s matches temp/navy-heavy/navySinking-b.wav closely and keep earlier temp folders untouched.
{
  const { encodeWav, loadSoundArt } = require('../work/export-sfx-wav.cjs');
  const SoundArt = loadSoundArt();
  const planB = [[0, 1, 0.26], [0.93, 0.88, 0.30], [1.66, 0.92, 0.22], [2.19, 0.84, 0.32], [2.80, 0.86, 0.25]];
  const full = SoundArt.render('navySinking', { blasts: planB, seed: 0x31415926 });
  const rate = SoundArt.rate;
  const after3s = full.subarray(3 * rate);
  const outDir = path.join('temp', 'navy-fire');
  fs.mkdirSync(outDir, { recursive: true });
  const fullPath = path.join(outDir, 'navySinking-b-fire.wav');
  const slicePath = path.join(outDir, 'navySinking-after3s.wav');
  fs.writeFileSync(fullPath, encodeWav(full, rate));
  fs.writeFileSync(slicePath, encodeWav(after3s, rate));
  fs.writeFileSync(path.join(outDir,'fire.wav'), encodeWav(full.subarray(3*rate,5*rate),rate));
  const prev = path.join('temp','navy-timber','navySinking-b-timber.wav');
  if(fs.existsSync(prev)){
    const before=fs.readFileSync(prev), after=fs.readFileSync(fullPath);
    for(const [start,end] of [[0,3],[5,10]]){
      const section=b=>b.subarray(44+2*rate*start,44+2*rate*end);
      assert(section(before).equals(section(after)), 'changed outside fire interval: '+start);
    }
  }

  // Compare 0-3s RMS of new Plan B against temp/navy-heavy/navySinking-b.wav
  const oldBPath = path.join('temp', 'navy-heavy', 'navySinking-b.wav');
  assert(fs.existsSync(oldBPath), 'temp/navy-heavy/navySinking-b.wav must remain untouched');
  const oldBuf = fs.readFileSync(oldBPath);
  const n3 = 3 * rate;
  let oldSq = 0, newSq = 0;
  for (let i = 0; i < n3; i++) {
    const ov = oldBuf.readInt16LE(44 + i * 2) / 32767;
    oldSq += ov * ov;
    newSq += full[i] * full[i];
  }
  const oldRms3 = Math.sqrt(oldSq / n3), newRms3 = Math.sqrt(newSq / n3);
  const diffDb = Math.abs(20 * Math.log10(newRms3 / oldRms3));
  assert(diffDb < 1.5, `0-3s blast loudness drifted vs Plan B: ${diffDb.toFixed(2)} dB`);

  const stats = arr => {
    let peak = 0, sq = 0;
    for (let i = 0; i < arr.length; i++) { const a = Math.abs(arr[i]); if (a > peak) peak = a; sq += arr[i] * arr[i]; }
    return { rms: Math.sqrt(sq / arr.length), peak };
  };
  const sFull = stats(full), sSlice = stats(after3s);
  assert(sFull.peak < 0.99 && sSlice.rms > 0.025);
  console.log(`Exported ${fullPath} (10s, rms=${sFull.rms.toFixed(4)}, peak=${sFull.peak.toFixed(4)}), 0-3s diff vs heavy-B=${diffDb.toFixed(2)} dB`);
  console.log(`Exported ${slicePath} (7s after 3s, rms=${sSlice.rms.toFixed(4)}, peak=${sSlice.peak.toFixed(4)})`);
  assert(fs.existsSync(path.join('temp', 'navy-sinking', 'navySinking.wav')), 'temp/navy-sinking must remain intact');
}

console.log('Royal Navy timber & water sinking SFX tests passed');
