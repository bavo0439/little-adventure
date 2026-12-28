// Only the Mini Games entrance mounts this scene. No raid session or reward is created here.
window.MerchantChase = function (main, returnToMenu, openRaid) {
  const config = MerchantRaidConfig.CHASE;

  document.querySelector('.mrSubtitle').textContent =
    `${config.seconds} วินาที · เก็บให้ได้ ${config.goal} แต้ม · ถูก +${config.hit} ผิด −${config.miss}`;
  main.innerHTML = `<section class="mc">
    <div class="mcSea">${chaseSea}
      <div class="mcHud"><span></span><b></b><output></output></div>
      <div class="mcDelta" aria-hidden="true"></div>
    </div>
    <div class="mcOrder"><strong aria-live="polite">🦜 กัปตัน เลือกระดับเลย!</strong>
      <button class="mrBtn mrBtnSail" aria-label="ฟังอีกครั้ง" hidden>🔊</button>
    </div>
    <div class="mcKeys"></div>
  </section>`;
  const find = selector => main.querySelector(selector);
  const scene = find('.mc');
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
  const course = find('.mcCourse');
  // Older iPad Safari lacks container units. Measure each layer independently
  // because the sailing area excludes the controls and changes on rotation.
  if (!CSS.supports('width', '1cqw') || !CSS.supports('height', '1cqh')) {
    const measure = new ResizeObserver(entries => {
      for (const { target, contentRect } of entries) {
        target.style.setProperty('--mc-w', contentRect.width / 100 + 'px');
        target.style.setProperty('--mc-h', contentRect.height / 100 + 'px');
      }
    });
    measure.observe(find('.mcSea'));
    measure.observe(course);
  }
  let rounds = [], pattern, type, sequence, step, mistakes, locked, timer, command;
  let score = 0, deadline, frame, finished = false;
  let position = 0, camera = 0;
  const gap = () => Math.max(0, config.goal - score);
  function updateScore() {
    progress.textContent = `★ ${score} / ${config.goal}`;
    find('.mcHud b').textContent = 'ระยะ ' + gap();
    scene.classList.toggle('close', gap() <= config.closeGap);
    // Compress the extra distance after repeated misses so both vessels stay on screen.
    scene.style.setProperty('--gap', gap() / (gap() + config.goal));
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
    if (!locked) speak(mistakes ? 'ลองอีกครั้ง  ' + command.replace(/ทาง|ไป(?=ซ้าย|ขวา|เฉียง)/g, '$&  ') : command);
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
  function sail(dir, correct) {
    const sign = 'LA'.includes(dir) ? -1 : 'RB'.includes(dir) ? 1 : 0;
    const turn = sign || (correct ? 0 : (sequence[step] === 'L' || sequence[step] === 'A' ? 1 : -1));
    const straight = sequence[step] === 'F';
    let duration;
    if (straight) {
      // A wrong turn is a temporary detour. The channel stays on the original course.
      camera = position;
      duration = correct ? config.dashMs : config.slideMs;
      course.classList.add(correct ? 'dashing' : 'sliding');
      scene.style.setProperty('--bank', 0);
    } else {
      position += turn * config.stride;
      camera = position - turn * config.lead;
      duration = correct ? config.moveMs : config.missMs;
      course.classList.add(correct ? 'following' : 'grounded');
      scene.style.setProperty('--bank', -turn * config.lead);
    }
    scene.style.setProperty('--run', duration + 'ms');
    scene.style.setProperty('--turn', turn);
    scene.style.setProperty('--position', position);
    scene.style.setProperty('--camera', camera);
    scene.style.setProperty('--merchant', correct || straight ? position : camera - turn * config.stride);
    face(player, straight ? -turn : turn);
    if (!straight) face(target, correct ? -turn : turn);
    if (!gap()) {
      finished = true;
      cancelAnimationFrame(frame);
      if (!straight) scene.classList.add('docked');
      replay.hidden = true;
      keys.querySelectorAll('button').forEach(key => { key.disabled = true; });
    }
    return duration;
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
    const remaining = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
    const text = remaining + ' วิ';
    if (clock.textContent !== text) clock.textContent = text;
    if (!remaining) return finish();
    frame = requestAnimationFrame(tick);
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
    course.classList.remove('grounded','following','dashing','sliding');
    rock.setAttribute('hidden', '');
    replay.hidden = true;
    keys.replaceChildren();
    scene.append(keys);
    if (won) {
      // Reserve the button's space so revealing it won't shift the ships.
      keys.style.visibility = 'hidden';
      keys.inert = true;
      const alreadyLevel = scene.classList.contains('docked');
      scene.classList.add('docked');
      // A straight finish must clear the mountain pass before lining up.
      if (alreadyLevel || matchMedia('(prefers-reduced-motion: reduce)').matches) drawAlongside();
      else timer = setTimeout(drawAlongside, config.dashMs);
      order.textContent = 'ตามทันแล้ว!';
      const go = button('ไปเอาสินค้ากัน', openRaid);
      go.className = 'mrBtn mrBtnSail mcGo';
      go.insertAdjacentHTML('afterbegin', '<svg aria-hidden="true" viewBox="-32 -24 64 48"><use href="#shipEmblem"/></svg>');
    } else {
      clock.textContent = '0 วิ';
      keys.hidden = true;
      scene.classList.add('escaped');
      face(target, -1);
      order.textContent = 'หมดเวลา ลองใหม่อีกครั้งนะ ' + score + ' แต้ม';
      timer = setTimeout(returnToMenu, config.dockMs);
    }
    speak(order.textContent);
  }
  function steer(dir, el) {
    if (locked || finished) return;
    if (performance.now() >= deadline) return finish();
    locked = true;
    hush();
    const correct = dir === sequence[step];
    score += correct ? config.hit : -config.miss;
    updateScore();
    delta.textContent = correct ? '+' + config.hit : '−' + config.miss;
    delta.className = correct ? 'mcDelta plus' : 'mcDelta minus';
    el.classList.add(correct ? 'hit' : 'miss');
    const duration = sail(dir, correct);
    timer = setTimeout(() => {
      delta.className = 'mcDelta';
      course.classList.remove('following','grounded','dashing','sliding');
      el.classList.remove('hit','miss');
      if (!gap() || performance.now() >= deadline) return finish();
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
      keys.querySelectorAll('button').forEach(key => key.classList.remove('wiggle','point'));
      mistakes = 0;
      if (++step < sequence.length) return promptStep();
      nextRound();
    }, duration);
  }
  function stop() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    hush();
  }
  window.addEventListener('pagehide', stop, { once:true });

  config.levels.forEach(([name, deck]) => {
    button(name, () => {
      pattern = deck;
      deadline = performance.now() + config.seconds * 1000;
      newReef();
      tick();
      keys.replaceChildren();
      find('.mcSea').append(keys);
      const directions = pattern.includes('D') ? 'LAFBR' : pattern.includes('F') ? 'LFR' : 'LR';
      for (const dir of directions) {
        const el = button('', () => steer(dir, el));
        el.dataset.dir = dir;
        el.className = 'mrBtn mcArrow';
        el.setAttribute('aria-label', labels[dir]);
        el.innerHTML = '<svg aria-hidden="true" viewBox="0 0 100 100"><path d="M39 24L65 50L39 76" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      }
      replay.hidden = false;
      nextRound();
    });
  });
};
