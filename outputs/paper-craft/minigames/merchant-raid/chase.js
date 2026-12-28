// Only the Mini Games entrance mounts this scene. No raid session or reward is created here.
window.MerchantChase = function (main, returnToMenu) {
  const config = MerchantRaidConfig.CHASE;

  document.querySelector('.mrSubtitle').textContent =
    `${config.seconds} วินาที · เก็บให้ได้ ${config.goal} แต้ม · ถูก +${config.hit} ผิด −${config.miss}`;
  main.innerHTML = `<section class="mc">
    <div class="mcSea">${chaseSea}
      <div class="mcHud"><span></span><output></output></div>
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
  const rock = find('.mcRock');
  const progress = find('output');
  const labels = { L:'ซ้าย', R:'ขวา', F:'ตรงไป', A:'เฉียงซ้าย', B:'เฉียงขวา' };
  const arrows = { L:'←', R:'→', F:'↑', A:'↖', B:'↗' };
  const side = () => GameRandom.pick(['L', 'R']);
  const clock = find('.mcHud span');
  const delta = find('.mcDelta');
  const target = find('.mcTarget');
  const course = find('.mcCourse');
  let rounds = [], pattern, type, sequence, step, mistakes, locked, timer, command;
  let score = 0, deadline, frame, finished = false;
  const updateScore = () => { progress.textContent = `★ ${score} / ${config.goal}`; };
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
    command = (type === 'H' ? 'หลบหินไปทาง' : sequence[step] === 'F' ? '' : 'ไปทาง') + remaining;
    order.textContent = '🦜 ' + command;
    locked = false;
    const dir = sequence[step];
    const sign = 'LA'.includes(dir) ? -1 : 'RB'.includes(dir) ? 1 : 0;
    const distance = 'AB'.includes(dir) ? '15%' : '26%';
    scene.style.setProperty('--shift', sign ? (sign < 0 ? '-' : '') + distance : '0%');
    scene.style.setProperty('--turn', sign);
    rock.toggleAttribute('hidden', !sign);
    course.classList.remove('following','escaping','straight');
    // Recenter the camera and ships together before starting the next turn.
    void course.offsetWidth;
    course.classList.toggle('straight', !sign);
    course.classList.add('escaping');
    face(target, -sign);
    listen();
  }
  function face(ship, facing) {
    if (facing) ship.style.setProperty('--facing', facing);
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
  function finish() {
    if (finished) return;
    finished = locked = true;
    stop();
    delta.className = 'mcDelta';
    player.classList.remove('miss');
    clock.textContent = '0 วิ';
    const won = score >= config.goal;
    course.className = 'mcCourse';
    rock.setAttribute('hidden', '');
    keys.hidden = replay.hidden = true;
    scene.classList.add(won ? 'docked' : 'escaped');
    face(target, won ? 1 : -1);
    face(player, 1);
    order.textContent = (won ? 'ตามทันแล้ว! ' : 'หมดเวลา ลองใหม่อีกครั้งนะ ') + score + ' แต้ม';
    speak(order.textContent);
    timer = setTimeout(returnToMenu, config.dockMs);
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
    if (correct) {
      face(player, 'LA'.includes(dir) ? -1 : 'RB'.includes(dir) ? 1 : 0);
      course.classList.add('following');
      scene.style.setProperty('--caught', Math.min(1, Math.max(0, score / config.goal)));
    } else player.classList.add('miss');
    timer = setTimeout(() => {
      delta.className = 'mcDelta';
      player.classList.remove('miss');
      el.classList.remove('hit','miss');
      if (performance.now() >= deadline) return finish();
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
    }, correct ? config.moveMs : config.missMs);
  }
  function stop() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    hush();
  }
  window.addEventListener('pagehide', stop, { once:true });
  scene.style.setProperty('--escape', config.escapeMs + 'ms');
  scene.style.setProperty('--follow', config.moveMs + 'ms');
  config.levels.forEach(([name, deck]) => {
    button(name, () => {
      pattern = deck;
      deadline = performance.now() + config.seconds * 1000;
      tick();
      keys.replaceChildren();
      const directions = pattern.includes('D') ? 'LAFBR' : pattern.includes('F') ? 'LFR' : 'LR';
      for (const dir of directions) {
        const el = button(arrows[dir] + '\n' + labels[dir], () => steer(dir, el));
        el.dataset.dir = dir;
      }
      replay.hidden = false;
      nextRound();
    });
  });
};
