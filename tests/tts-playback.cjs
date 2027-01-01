const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '../outputs/paper-craft');
const configSrc = fs.readFileSync(path.join(root, 'audio/config.js'), 'utf8');
const indexSrc = fs.readFileSync(path.join(root, 'audio/tts-index.js'), 'utf8');
const speechSrc = fs.readFileSync(path.join(root, 'audio/speech.js'), 'utf8');

function createHarness(opts = {}) {
  const events = [];
  const startedSources = [];
  const stoppedSources = [];
  const webSpeechSpoken = [];
  const ducking = [];
  let fetchCount = 0;

  class MockAudioBuffer {
    constructor(len = 2400, sr = 24000) {
      this.numberOfChannels = 1;
      this.sampleRate = sr;
      this.length = len;
      this.duration = len / sr;
      this._data = new Float32Array(len).fill(0.2);
    }
    getChannelData() { return this._data; }
    copyToChannel(src) { this._data = new Float32Array(src); }
  }

  class MockSource {
    constructor(ctx) { this.ctx = ctx; this.buffer = null; this.onended = null; this.stopped = false; }
    connect() {}
    start(when) {
      startedSources.push({ when, duration: this.buffer.duration, src: this });
      events.push('mp3:start');
      if (opts.autoEndMp3 !== false) {
        this._t = setTimeout(() => {
          if (!this.stopped && this.onended) {
            events.push('mp3:end');
            this.onended();
          }
        }, opts.mp3EndMs ?? 15);
      }
    }
    stop() {
      this.stopped = true;
      clearTimeout(this._t);
      stoppedSources.push(this);
      events.push('mp3:stop');
    }
  }

  class MockAudioContext {
    constructor() { this.state = opts.ctxState || 'running'; this.currentTime = 1.0; this.destination = {}; }
    async resume() { this.state = 'running'; }
    createBuffer(ch, len, sr) { return new MockAudioBuffer(len, sr); }
    createBufferSource() { return new MockSource(this); }
    async decodeAudioData() { return new MockAudioBuffer(2400, 24000); }
  }

  class MockUtterance {
    constructor(text) { this.text = text; }
  }

  const mockSynth = {
    speaking: false,
    pending: false,
    paused: false,
    getVoices: () => [{ lang: 'th-TH', name: 'Premwadee', localService: true }],
    resume() {},
    cancel() { events.push('ws:cancel'); },
    speak(u) {
      webSpeechSpoken.push(u.text);
      events.push('ws:speak:' + u.text);
      setTimeout(() => {
        u.onstart?.();
        setTimeout(() => u.onend?.(), 10);
      }, 5);
    }
  };

  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    Promise,
    Map,
    Set,
    Array,
    Object,
    Math,
    URL,
    Error,
    Float32Array,
    GameSound: { setDucking: v => ducking.push(v) },
    SpeechSynthesisUtterance: MockUtterance,
    document: { currentScript: { src: opts.scriptUrl || 'http://127.0.0.1:8080/audio/speech.js' } },
    fetch: opts.fetch || (async url => {
      fetchCount++;
      events.push('fetch:' + path.basename(url));
      return { ok: true, status: 200, arrayBuffer: async () => new ArrayBuffer(128) };
    }),
    window: null
  };
  sandbox.window = {
    navigator: { userAgent: opts.userAgent || 'Mozilla/5.0 Chrome/152', platform: 'Win32', maxTouchPoints: 0 },
    AudioContext: MockAudioContext,
    Audio: opts.Audio,
    speechSynthesis: mockSynth,
    SpeechSynthesisUtterance: MockUtterance,
    addEventListener() {}
  };

  const cfgPatch = opts.ttsCfgOverride
    ? `\nObject.assign(SpeechConfig.tts,{});` // SpeechConfig.tts is frozen; override ttsCfg below if requested
    : '';
  vm.createContext(sandbox);
  vm.runInContext(
    configSrc + '\n' + indexSrc + '\n' + speechSrc +
    (opts.ttsCfgOverride ? `\nttsCfg=()=>Object.assign({},SpeechConfig.tts,${JSON.stringify(opts.ttsCfgOverride)});` : '') +
    '\nthis.__api={resolveTtsLine,ttsJoinerGapMs,speak,speakLines,hush,ttsBuffers,loadTtsBuffer,ensureTtsCtx,SpeechConfig,TTSIndex};',
    sandbox
  );
  return { ...sandbox.__api, events, startedSources, stoppedSources, webSpeechSpoken, ducking, getFetchCount: () => fetchCount };
}

(async () => {
  {
    const media=[],results=[]
    class LocalAudio {
      constructor(url){this.url=url;media.push(this)}
      play(){this.onplaying();return Promise.resolve()}
      pause(){this.paused=true}
      removeAttribute(){}
      load(){}
    }
    const h=createHarness({scriptUrl:'file:///C:/local%20game/audio/speech.js',Audio:LocalAudio})
    const play=()=>h.speak('ถังสมบัติอยู่ทางทิศเหนือของเกาะค้างคาว',[],null,ok=>results.push(ok))
    play()
    assert.equal(media[0].url,'file:///C:/local%20game/audio/tts/CL-0045.mp3')
    media[0].onended()
    await new Promise(r=>setTimeout(r,60))
    assert(media[1].url.endsWith('/CL-0046.mp3'))
    media[1].onended()
    play()
    const late=media[2].onended
    h.hush()
    late()
    assert(media[2].paused)
    assert.deepEqual(results,[true,false])
    assert.equal(h.getFetchCount(),0)
    assert.equal(h.webSpeechSpoken.length,0)
    play()
    media[3].onerror()
    assert.equal(h.webSpeechSpoken.length,1)
    h.hush()
    console.log('PASS file URL playback, cancellation and fallback')
  }
  // 1. Resolution & timing tests
  {
    const h = createHarness();
    // Single-clip & aliases
    assert.deepStrictEqual([...h.resolveTtsLine('เย้, ตกปลาได้แล้วกัปตัน', 'default').files], ['CL-0036']);
    assert.deepStrictEqual([...h.resolveTtsLine('เย้ ชนะแล้ว! กัปตันน้อยปราบมังกรได้แล้ว', 'default').files], ['CL-1033']);
    assert.deepStrictEqual([...h.resolveTtsLine('งอ', 'default').files], ['CL-0004']);
    assert.deepStrictEqual([...h.resolveTtsLine('งองู', 'default').files], ['CL-0004']);
    assert.strictEqual(h.resolveTtsLine('งอ', 'default').padEndMs, 500);
    assert.deepStrictEqual([...h.resolveTtsLine('สอง', 'default').files], ['CL-0016'], 'CL-0537 aliases to CL-0016');

    // Multi-clip sentence resolution
    const barrel = h.resolveTtsLine('ถังสมบัติอยู่ทางทิศเหนือของเกาะค้างคาว', 'default');
    assert.deepStrictEqual([...barrel.files], ['CL-0045', 'CL-0046']);
    assert.deepStrictEqual([...barrel.joiners], ['']);
    assert.strictEqual(h.ttsJoinerGapMs(''), 25);

    const fairy = h.resolveTtsLine('จงฟังที่ข้าเล่าให้ดี เพื่อตอบคำถามปริศนา 2 ข้อ ต่อจากนี้', 'fairy');
    assert.deepStrictEqual([...fairy.files], ['CL-0015', 'CL-0016', 'CL-0017']);
    assert.strictEqual(h.ttsJoinerGapMs(' '), 280, '280ms gap + 20ms trim pad = 300ms exact');
    assert.strictEqual(h.ttsJoinerGapMs('  '), 380, '380ms gap + 20ms trim pad = 400ms exact');
    assert.strictEqual(h.ttsJoinerGapMs(', '), 480, '480ms gap + 20ms trim pad = 500ms exact');

    // Unready (PENDING) returns null -> triggers Web Speech fallback
    assert.strictEqual(h.resolveTtsLine('ข้อความที่ยังไม่ได้ผลิตในคลัง', 'default'), null);
    console.log('PASS 1: resolution, aliases, and exact non-doubled pause timing');
  }

  // 2. Mixed queue: MP3 line + Web Speech fallback line + MP3 line
  {
    const h = createHarness({ mp3EndMs: 10 });
    let doneResult = null;
    await new Promise(resolve => {
      h.speakLines(
        ['เลือกภาพที่ตรงทุกรายละเอียด', 'ข้อความที่ยังไม่ได้ผลิตในคลัง', 'กอ'],
        10, null, ok => { doneResult = ok; resolve(); }, 0, 10, null, 'question', false
      );
    });
    assert.strictEqual(doneResult, true);
    assert.strictEqual(h.startedSources.length, 2, '2 MP3 lines played via Web Audio');
    assert.deepStrictEqual(h.webSpeechSpoken, ['ข้อความที่ยังไม่ได้ผลิตในคลัง'], '1 PENDING line fell back to Web Speech');
    assert.strictEqual(h.ducking.includes('question'), true);
    assert.strictEqual(h.ducking.at(-1), false);
    console.log('PASS 2: mixed MP3 + Web Speech per-line fallback and ducking');
  }

  // 3. Network/fetch error on MP3 -> seamless fallback to Web Speech
  {
    const h = createHarness({
      fetch: async () => ({ ok: false, status: 404 })
    });
    let doneResult = null;
    await new Promise(resolve => {
      h.speakLines(['เลือกภาพที่ตรงทุกรายละเอียด'], 10, null, ok => { doneResult = ok; resolve(); });
    });
    assert.strictEqual(doneResult, true);
    assert.strictEqual(h.startedSources.length, 0);
    assert.deepStrictEqual(h.webSpeechSpoken, ['เลือกภาพที่ตรงทุกรายละเอียด']);
    console.log('PASS 3: fetch 404 falls back seamlessly to Web Speech');
  }

  // 4. Cancel (hush) mid-fetch -> 0 stale audio starts, done(false) fires once
  {
    let resolveFetch;
    const h = createHarness({
      fetch: () => new Promise(res => { resolveFetch = res; })
    });
    const doneCalls = [];
    h.speakLines(['เลือกภาพที่ตรงทุกรายละเอียด'], 10, null, ok => doneCalls.push(ok));
    h.hush();
    resolveFetch({ ok: true, status: 200, arrayBuffer: async () => new ArrayBuffer(64) });
    await new Promise(r => setTimeout(r, 30));
    assert.deepStrictEqual(doneCalls, [false], 'done(false) fires exactly once on hush');
    assert.strictEqual(h.startedSources.length, 0, 'cancelled fetch must never start audio');
    console.log('PASS 4: hush() mid-fetch cancels cleanly without late audio');
  }

  // 5. Cancel (hush) mid-playback -> stops active AudioBufferSourceNode, done(false) once
  {
    const h = createHarness({ autoEndMp3: false });
    const doneCalls = [];
    h.speakLines(['เลือกภาพที่ตรงทุกรายละเอียด'], 10, null, ok => doneCalls.push(ok));
    await new Promise(r => setTimeout(r, 25));
    assert.strictEqual(h.startedSources.length, 1);
    h.hush();
    assert.strictEqual(h.stoppedSources.length, 1, 'active AudioBufferSourceNode stopped immediately');
    assert.deepStrictEqual(doneCalls, [false]);
    console.log('PASS 5: hush() mid-playback stops Web Audio source cleanly');
  }

  // 6. Bounded LRU decoded cache (cacheMax = 24)
  {
    const h = createHarness();
    const ctx = h.ensureTtsCtx();
    for (let i = 1; i <= 30; i++) {
      await h.loadTtsBuffer(ctx, 'CL-' + String(i).padStart(4, '0'));
    }
    assert.strictEqual(h.ttsBuffers.size, 24, 'LRU cache must never exceed cacheMax (24)');
    assert.strictEqual(h.ttsBuffers.has('CL-0001'), false, 'oldest evicted');
    assert.strictEqual(h.ttsBuffers.has('CL-0030'), true, 'newest retained');
    console.log('PASS 6: bounded LRU decoded buffer cache (max 24)');
  }

  // 7. Hung fetch/decode timeout -> cleans up and falls back to Web Speech cleanly
  {
    let aborted = false;
    const h = createHarness({
      ttsCfgOverride: { loadTimeoutMs: 40 },
      fetch: (_url, init) => new Promise((_res, rej) => {
        init?.signal?.addEventListener?.('abort', () => { aborted = true; rej(new Error('aborted')); });
      })
    });
    let doneResult = null;
    await new Promise(resolve => {
      h.speakLines(['เลือกภาพที่ตรงทุกรายละเอียด'], 10, null, ok => { doneResult = ok; resolve(); });
    });
    assert.strictEqual(doneResult, true);
    assert.deepStrictEqual(h.webSpeechSpoken, ['เลือกภาพที่ตรงทุกรายละเอียด'], 'hung fetch fell back to Web Speech');
    console.log('PASS 7: hung fetch/decode timeout cleans up and falls back to Web Speech');
  }

  // 8. Hung onended -> endGuardTimer releases cleanly and late onended cannot double-fire done
  {
    const h = createHarness({
      autoEndMp3: false,
      ttsCfgOverride: { endGuardPaddingMs: 30 }
    });
    const doneCalls = [];
    await new Promise(resolve => {
      h.speakLines(['เลือกภาพที่ตรงทุกรายละเอียด'], 10, null, ok => { doneCalls.push(ok); resolve(); });
    });
    assert.deepStrictEqual(doneCalls, [false], 'endGuardTimer completes with confirmed=false');
    // Simulate a late onended firing after endGuardTimer already settled
    const src = h.startedSources[0].src;
    if (src.onended) src.onended();
    await new Promise(r => setTimeout(r, 20));
    assert.deepStrictEqual(doneCalls, [false], 'late onended must never double-fire done');
    console.log('PASS 8: hung onended guarded by endGuardTimer with single-fire protection');
  }

  // 9. Verify real resolveTtsLine() across ALL 1,500 sentences + CL-1033 (dragon victory) and MP3 existence on disk
  {
    const h = createHarness();
    const csvTxt = fs.readFileSync(path.resolve(__dirname, '../docs/tts-review/hybrid-1032/all-sentences.csv'), 'utf8').replace(/^\uFEFF/, '');
    const rows = []; let row = [], cur = '', inQ = false;
    for (let i = 0; i < csvTxt.length; i++) {
      const ch = csvTxt[i];
      if (inQ) {
        if (ch === '"' && csvTxt[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') inQ = false;
        else cur += ch;
      } else {
        if (ch === '"') inQ = true;
        else if (ch === ',') { row.push(cur); cur = ''; }
        else if (ch === '\r') {}
        else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
        else cur += ch;
      }
    }
    if (cur.length || row.length) { row.push(cur); rows.push(row); }
    const headers = rows[0];
    const sents = rows.slice(1).filter(r => r.length > 1).map(r => {
      const o = {}; headers.forEach((k, i) => o[k] = r[i] ?? ''); return o;
    });
    const ttsDir = path.join(root, 'audio/tts');
    let ok = 0;
    for (const s of sents) {
      const prof = (s['รูปแบบเสียง'] || 'default').trim();
      const txt = s['ข้อความที่อ่าน'];
      const res = h.resolveTtsLine(txt, prof);
      assert.ok(res && res.files && res.files.length > 0, `resolveTtsLine failed for ${s['รหัสข้อความ']} (${prof}|${txt})`);
      for (const fid of res.files) {
        assert.ok(fs.existsSync(path.join(ttsDir, fid + '.mp3')), `Missing MP3 ${fid}.mp3 for ${s['รหัสข้อความ']}`);
      }
      ok++;
    }
    const dragonRes = h.resolveTtsLine('เย้ ชนะแล้ว! กัปตันน้อยปราบมังกรได้แล้ว', 'excited');
    assert.deepStrictEqual([...dragonRes.files], ['CL-1033']);
    assert.ok(fs.existsSync(path.join(ttsDir, 'CL-1033.mp3')));
    const fishRes = h.resolveTtsLine('เย้, ตกปลาได้แล้วกัปตัน', 'default');
    assert.deepStrictEqual([...fishRes.files], ['CL-0036']);
    assert.ok(fs.existsSync(path.join(ttsDir, 'CL-0036.mp3')));
    console.log(`PASS 9: real resolveTtsLine() verified ${ok}/1500 sentences + CL-1033 + CL-0036`);
  }

  console.log('ALL TTS PLAYBACK TESTS PASSED');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
