window.MerchantChase = function (main, returnToMenu, openRaid, options) {
  const config = MerchantRaidConfig.CHASE;
  function resolveSound() {
    try {
      if (window.frameElement && window.frameElement.raidSound) return window.frameElement.raidSound;
    } catch {}
    if (typeof GameSound !== 'undefined') return GameSound;
    return null;
  }
  function playSfx(fn) {
    const s = resolveSound();
    if (!s) return;
    try { fn(s); } catch {}
  }

  document.querySelector('.mrSubtitle').textContent =
    `${config.seconds} วินาที · ตอบถูก ${config.goal} ครั้ง`;
  main.innerHTML = `<section class="mc">
    <div class="mcSea">${chaseSea}
      <div class="mcHud"><span></span><b></b><output></output></div>
      <div class="mcDelta" aria-hidden="true"></div>
    </div>
    <div class="mcOrder"><strong aria-live="polite">🦜 กัปตัน พร้อมหรือยัง?</strong>
      <button class="mrBtn mrBtnSail" aria-label="ฟังอีกครั้ง" hidden>🔊</button>
    </div>
    <div class="mcKeys"></div>
  </section>`;
  const find = selector => main.querySelector(selector);
  const scene = find('.mc');
  scene.style.setProperty('--sway', config.swayMs + 'ms');
  scene.style.setProperty('--sand-time', config.sandMs + 'ms');
  scene.style.setProperty('--run', config.turnMs + 'ms');
  const keys = find('.mcKeys');
  const order = find('strong');
  const replay = find('button');
  const player = find('.mcPlayer');
  let rock = find('.mcRock');
  const progress = find('output');
  const labels = { L:'ซ้าย', R:'ขวา', F:'ตรงไป', A:'เฉียงซ้าย', B:'เฉียงขวา' };
  const side = () => GameRandom.pick(['L', 'R']);
  const clock = find('.mcHud span');
  const delta = find('.mcDelta');
  const target = find('.mcTarget');
  const merchantPath = find('.mcMerchantPath');
  const course = find('.mcCourse');
  const sea = find('.mcSea');
  function layoutChase() {
    const h = config.horizon;
    const progressRatio = score / config.goal;
    const horizon = h.startPct + (h.endPct - h.startPct) * progressRatio;
    const docked = scene.classList.contains('docked');
    const w = course.offsetWidth, height = course.offsetHeight;
    if (!w || !height) return;
    const base = Math.min(height * h.shipHRatio, w * h.shipWRatio, h.shipMaxW);
    const pirateW = base * h.pirateScale * h.originalScale;
    const merchantW = base * h.startScale * (1 - progressRatio) + pirateW * h.finalRatio * progressRatio;
    const pivot = h.shipPivotY - 0.5;
    const shipY = Math.min(height * h.playerPct / 100, height - pirateW * h.pirateAspect / 2);
    const waterline = shipY + pirateW * h.pirateAspect * pivot;
    const hiddenHull = base * h.startScale * h.shipAspect * (h.shipPivotY - (1 - h.hullClip));
    const seaWidth = sea.offsetWidth, seaHeight = sea.offsetHeight;
    const courseLeft = course.offsetLeft, courseTop = course.offsetTop;
    const initialWater = waterline - (seaHeight * h.startPct / 100 - courseTop) - hiddenHull;
    const distance = initialWater * (1 - (1 - h.waterRatio) * progressRatio);
    const clip = h.hullClip * (1 - progressRatio);
    const targetY = waterline - distance - merchantW * h.shipAspect * pivot;
    const playerY = docked ? height * h.dockedPct / 100 : shipY;
    scene.style.setProperty('--horizon-y', horizon + '%');
    // Use the full sea height for scenery, independent of the inset sailing course.
    scene.style.setProperty('--ocean-height', seaHeight * (1 - horizon / 100) + 'px');
    scene.style.setProperty('--player-y', playerY + 'px');
    // Anchor the hull independently of Safari's animated percentage translation.
    const merchantCenter = docked ? playerY : targetY;
    scene.style.setProperty('--target-top', (merchantCenter - merchantW * h.shipAspect / 2) + 'px');
    scene.style.setProperty('--target-half', merchantW / 2 + 'px');
    scene.style.setProperty('--pirate-width', pirateW + 'px');
    scene.style.setProperty('--merchant-width', merchantW + 'px');
    scene.style.setProperty('--hull-clip', clip * 100 + '%');
    scene.style.setProperty('--sand-y', waterline + 'px');
    const shipX = courseLeft + w * (0.5 + (position - camera) / 100);
    // Bring the merchant alongside gradually, keeping its bow on screen.
    const approach = Math.max(0, 1 - gap() / config.closeGap);
    const room = Math.max(0, w / 2 - merchantW / 2 - w * config.lead / 100);
    scene.style.setProperty('--approach-x', Math.min(room, pirateW / 2) * approach + 'px');
    const left = shipX / 2;
    const right = (seaWidth + shipX) / 2;
    scene.style.setProperty('--left-x', left + 'px');
    scene.style.setProperty('--right-x', right + 'px');
    scene.style.setProperty('--center-x', shipX + 'px');
    scene.style.setProperty('--keys-y', courseTop + playerY + 'px');
    scene.style.setProperty('--key-scale', config.keyScale);
    scene.style.setProperty('--key-room', Math.min(left, seaWidth - right) + 'px');
  }
  const layoutObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(layoutChase) : null;
  if (layoutObserver) {
    layoutObserver.observe(sea);
    layoutObserver.observe(course);
  }
  // Older iPad Safari lacks container units. Measure each layer independently
  // because the sailing area excludes the controls and changes on rotation.
  if (!CSS.supports('width', '1cqw') || !CSS.supports('height', '1cqh')) {
    const measure = new ResizeObserver(entries => {
      for (const { target, contentRect } of entries) {
        target.style.setProperty('--mc-w', contentRect.width / 100 + 'px');
        target.style.setProperty('--mc-h', contentRect.height / 100 + 'px');
      }
      layoutChase();
    });
    measure.observe(sea);
    measure.observe(course);
  }
  let rounds = [], pattern, type, sequence, step, mistakes, locked, timer, command;
  let score = 0, deadline, clockTimer, finished = false;
  let position = 0, camera = 0, escapeX = 0;
  const gap = () => Math.max(0, config.goal - score);
  function updateScore() {
    progress.textContent = `★ ${score} / ${config.goal}`;
    find('.mcHud b').textContent = 'ระยะ ' + gap();
    scene.classList.toggle('close', gap() <= config.closeGap);
    layoutChase();
  }
  updateScore();
  clock.textContent = config.seconds + ' วิ';

  function button(text, act) {
    const el = document.createElement('button');
    el.className = 'mrBtn mrBtnReset';
    el.textContent = text;
    el.onclick = act;
    keys.append(el);
    return el;
  }
  function listen() {
    if (locked || finished) return;
    hush();
    keys.hidden = true;
    const text = mistakes ? 'ลองอีกครั้ง  ' + command.replace(/ทาง|ไป(?=ซ้าย|ขวา|เฉียง)/g, '$&  ') : command;
    // Also allow play when the device has no speech engine.
    speak(text, [], null, () => {
      if (!locked && !finished) keys.hidden = false;
    });
  }
  replay.onclick = listen;
  function promptStep() {
    const remaining = sequence.slice(step).map(dir => labels[dir]).join(' แล้วไป');
    command = (type === 'H' && gap() > config.closeGap ? 'หลบหินไปทาง' : sequence[step] === 'F' ? '' : 'ไปทาง') + remaining;
    order.textContent = '🦜 ' + command;
    locked = false;
    listen();
  }
  function face(ship, facing) {
    if (facing) ship.style.setProperty('--facing', facing);
  }
  function newReef() {
    const next = rock.cloneNode(true);
    next.toggleAttribute('hidden', gap() <= config.closeGap);
    next.style.setProperty('--reef', position);
    rock.replaceWith(next);
    rock = next;
  }
  function heading(dir) {
    return 'LA'.includes(dir) ? -1 : 'RB'.includes(dir) ? 1 : 0;
  }
  function escape() {
    const sign = heading(sequence[step]);
    face(target, -sign);
    escapeX = sign ? camera + sign * config.stride : position;
    // Keep this transform untouched throughout a successful pursuit. Only the
    // parent camera pans while the child hull changes size and height.
    merchantPath.style.transform = 'translateX(' + escapeX + '%)';
    scene.style.setProperty('--turn', sign);
    course.classList.add(sign ? 'evading' : 'ahead');
    if (!gap()) {
      finished = true;
      clearTimeout(clockTimer);
    }
  }
  function sail(dir, correct) {
    const turn = heading(dir);
    const straight = sequence[step] === 'F';
    course.classList.remove('evading','ahead');
    if (straight) {
      camera = position;
      course.classList.add(correct ? 'dashing' : 'sliding');
    } else {
      // Follow the existing destination without moving the merchant back to the player.
      position = correct ? escapeX : position + turn * config.stride;
      camera = position - turn * config.lead;
      course.classList.add(correct ? 'following' : 'grounded');
    }
    scene.style.setProperty('--bank', -turn * config.lead);
    scene.style.setProperty('--turn', turn);
    scene.style.setProperty('--position', position);
    scene.style.setProperty('--camera', camera);
    if (!correct && !straight) {
      // Reframe a missed turn only as the camera pans, keeping the target in sight.
      const retryX = camera + heading(sequence[step]) * config.lead;
      merchantPath.style.transform = 'translateX(' + retryX + '%)';
    }
    face(player, straight ? -turn : turn);
    if (!gap()) {
      keys.hidden = true;
      replay.hidden = true;
      keys.querySelectorAll('button').forEach(key => { key.disabled = true; });
    }
    // Apply size and position together after leaving the escape transition.
    updateScore();
  }
  function nextRound() {
    if (!rounds.length) {
      const mirror = side() === 'R';
      rounds = GameRandom.shuffle([...pattern].map(d => mirror && d === 'L' ? 'R' : mirror && d === 'R' ? 'L' : d));
    }
    type = rounds.pop();
    sequence = type === 'S' ? [side(), side()] : type === 'T' ? [side(), side(), side()] :
      [type === 'H' ? side() : type === 'D' ? GameRandom.pick(['A','B']) : type];
    step = mistakes = 0;
    promptStep();
  }
  function tick() {
    const ms = deadline - performance.now();
    const remaining = Math.max(0, Math.ceil(ms / 1000));
    const text = remaining + ' วิ';
    if (clock.textContent !== text) clock.textContent = text;
    if (!remaining) {
      if (options && typeof options.onTimeout === 'function') {
        if (!finished && gap() > 0) finish();
        return;
      }
      if (!locked) finish();
      return;
    }
    clockTimer = setTimeout(tick, ms - (remaining - 1) * 1000);
  }
  async function drawAlongside() {
    // Start from the actual sway offset so the merchant doesn't snap sideways.
    target.style.translate = getComputedStyle(target).translate;
    target.style.animation = 'none';
    scene.style.setProperty('--alongside', config.alongsideMs + 'ms');
    scene.classList.add('boarding');
    void target.offsetWidth;
    target.style.removeProperty('translate');
    scene.classList.add('moored');
    const docking = [player, target].flatMap(ship => ship.getAnimations())
      .filter(animation => ['margin-left', 'translate'].includes(animation.transitionProperty));
    await Promise.allSettled(docking.map(animation => animation.finished));
    keys.style.removeProperty('visibility');
    keys.inert = false;
  }
  function finish() {
    const won = gap() === 0;
    finished = locked = true;
    stop();
    delta.className = 'mcDelta';
    course.classList.remove('grounded','following','dashing','sliding','evading','ahead');
    rock.setAttribute('hidden', '');
    replay.hidden = true;
    keys.replaceChildren();
    scene.append(keys);
    keys.hidden = false;
    if (won) {
      // Reserve the button's space so revealing it won't shift the ships.
      keys.style.visibility = 'hidden';
      keys.inert = true;
      scene.classList.add('docked');
      layoutChase();
      // Complete the approach before pulling alongside.
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) drawAlongside();
      else timer = setTimeout(drawAlongside, config.turnMs);
      order.textContent = 'ตามทันแล้ว!';
      playSfx(s => s.result?.('victory'));
      const go = button('ไปเอาสินค้ากัน', () => {
        playSfx(s => s.stopMusic?.());
        openRaid();
      });
      go.className = 'mrBtn mrBtnSail mcGo';
      go.insertAdjacentHTML('afterbegin', '<svg aria-hidden="true" viewBox="-32 -24 64 48"><use href="#shipEmblem"/></svg>');
    } else {
      clock.textContent = '0 วิ';
      keys.hidden = true;
      playSfx(s => s.result?.('defeat'));
      if (options && typeof options.onTimeout === 'function') {
        options.onTimeout();
        return;
      }
      scene.classList.add('escaped');
      face(target, -1);
      order.textContent = 'หมดเวลา ลองใหม่อีกครั้งนะ ' + score + ' แต้ม';
      timer = setTimeout(returnToMenu, config.dockMs);
    }
    speak(order.textContent);
  }
  function steer(dir, el) {
    if (locked || finished || keys.hidden) return;
    if (performance.now() >= deadline) return finish();
    locked = true;
    hush();
    const correct = dir === sequence[step];
    if (correct) score++;
    for (const arrow of keys.children) {
      arrow.hidden = arrow !== el;
      arrow.classList.remove('wiggle','point');
    }
    el.classList.add(correct ? 'hit' : 'miss');
    playSfx(s => s.answer?.(correct));
    escape();
    replay.disabled = true;
    timer = setTimeout(() => follow(dir, el, correct), config.turnMs);
  }
  function follow(dir, el, correct) {
    delta.textContent = correct ? '+1' : '';
    delta.className = correct ? 'mcDelta plus' : 'mcDelta minus';
    keys.hidden = true;
    sail(dir, correct);
    timer = setTimeout(() => {
      if (course.classList.contains('grounded')) {
        course.classList.add('stuck');
        playSfx(s => s.hookSplash?.());
        timer = setTimeout(resume, config.sandMs);
      } else resume();
    }, config.turnMs);
    function resume() {
      course.classList.remove('stuck');
      delta.className = 'mcDelta';
      course.classList.remove('following','grounded','dashing','sliding');
      el.classList.remove('hit','miss');
      for (const arrow of keys.children) arrow.hidden = false;
      if (!gap() || performance.now() >= deadline) return finish();
      replay.disabled = false;
      newReef();
      if (!correct) {
        mistakes++;
        const hint = find('[data-dir="' + sequence[step] + '"]');
        if (mistakes >= config.wiggle) hint.classList.add('wiggle');
        if (mistakes >= config.point) hint.classList.add('point');
        locked = false;
        order.textContent = '🦜 ลองอีกครั้ง ' + command;
        listen();
        return;
      }
      mistakes = 0;
      if (++step < sequence.length) return promptStep();
      nextRound();
    }
  }
  function stop() {
    clearTimeout(timer);
    clearTimeout(clockTimer);

    hush();
  }
  window.addEventListener('pagehide', () => {
    layoutObserver?.disconnect();
    stop();
  }, { once:true });

  function prepareDeck(deck) {
    pattern = deck;
    keys.replaceChildren();
    find('.mcSea').append(keys);
    const directions = pattern.includes('D') ? 'LAFBR' : pattern.includes('F') ? 'LFR' : 'LR';
    for (const dir of directions) {
      const el = button('', () => steer(dir, el));
      el.disabled = true;
      el.dataset.dir = dir;
      el.className = 'mrBtn mcArrow';
      el.setAttribute('aria-label', labels[dir]);
      el.innerHTML = '<svg aria-hidden="true" viewBox="0 0 100 100"><path d="M39 24L65 50L39 76" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    layoutChase();
  }

  locked = true;
  newReef();
  const level = document.getElementById('chaseLevel');
  if (options?.mapDifficulty) {
    const levelMap = { easy: 0, normal: 1, hard: 2 };
    const idx = Object.hasOwn(levelMap, options.mapDifficulty) ? levelMap[options.mapDifficulty] : 1;
    prepareDeck((config.levels[idx] || config.levels[1] || config.levels[0])[1]);
  } else {
    for (const [name, deck] of config.levels) level.add(new Option(name, deck));
    level.hidden = false;
    level.onchange = () => prepareDeck(level.value);
    prepareDeck(level.value);
  }
  return () => {
    for (const arrow of keys.children) arrow.disabled = false;
    replay.hidden = false;
    deadline = performance.now() + config.seconds * 1000;
    tick();
    nextRound();
  };
};
