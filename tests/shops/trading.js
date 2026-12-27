window.addEventListener('load', async () => {
  const errs = [];
  window.onerror = (m, s, l) => errs.push(m + ' ' + s + ':' + l);
  const done = (ok, msg) => {
    const el = document.createElement('div');
    el.id = 'testResult';
    el.textContent = (ok ? 'PASS: ' : 'FAIL: ') + msg + (errs.length ? ' | ERRS: ' + errs.join('; ') : '');
    document.body.append(el);
  };
  try {
    const expect = (v, msg) => { if (!v) throw Error(msg); };
    const waitMs = ms => new Promise(r => setTimeout(r, ms));
    const rectsOverlap = (a, b, pad = 2) =>
      !(a.right <= b.left + pad || a.left >= b.right - pad || a.bottom <= b.top + pad || a.top >= b.bottom - pad);
    const cardinals = ['เหนือ','ออก','ใต้','ตก'];
    const wrongLine = 'กัปตันครับ เพราะเราเลี้ยวผิดทาง เราเสียเสบียง 1 ลัง';
    expect(document.querySelectorAll('#fishBadge path').length === 4, 'Map fish geometry');
    expect(document.querySelectorAll('#foodBadge path').length === 8, 'Map bread geometry');
    localStorage.removeItem(key);
    const spoken = [];
    let hushCount = 0;
    speak = t => spoken.push(t);
    hush = () => { hushCount++; };
    let saveCalls = 0;
    const origWrite = SaveManager.write;
    SaveManager.write = data => { saveCalls++; return origWrite(data); };

    state = { ...fresh('normal'), coins: 12, compasses: 2, crew: { fish: 6, food: 3, round: 1 } };
    origWrite(state);
    document.getElementById('gate')?.close();
    const shipEl = document.getElementById('ship');
    if (shipEl) shipEl.setAttribute('transform', 'translate(220 310)');
    const shipBefore = shipEl?.getAttribute('transform') ?? null;

    const origInt = GameRandom.integer;
    let forcedX = 0, forcedY = 0, forcedRateIdx = 0;
    let pickStep = 0;
    GameRandom.integer = (n) => {
      if (n === 4) return pickStep++ % 2 === 0 ? forcedX : forcedY;
      if (n === 3) return forcedRateIdx;
      return origInt(n);
    };

    // 1. All 16 heading pairs on BOTH Food Shop and Fish Shop
    for (const [btnId, shopId, dest] of [['foodShopBtn', 'food', 'ร้านขายขนมปัง'], ['fishShopBtn', 'fish', 'ตลาดปลา']]) {
      for (let x = 0; x < 4; x++) {
        for (let y = 0; y < 4; y++) {
          forcedX = x; forcedY = y; pickStep = 0;
          spoken.length = 0;
          document.getElementById(btnId).click();
          const dlg = document.querySelector('dialog.fishShopGate[open]');
          expect(dlg && dlg.open, `${shopId} gate open (${x},${y})`);
          expect(dlg.dataset.shopId === shopId, `${shopId} dataset.shopId`);
          const expectedQ = `กัปตันครับ ตอนนี้หัวเรือแล่นไปทางทิศ ${cardinals[x]} ถ้า${dest}อยู่ทางทิศ ${cardinals[y]} เราต้องเลี้ยวไปทางไหนครับ`;
          expect(dlg.querySelector('.gateQuestion').textContent === expectedQ, `${shopId} exact Q (${x},${y})`);
          expect(spoken[0] === expectedQ, `${shopId} spoke Q`);
          const expectedDelta = (y - x + 4) % 4;
          expect(dlg.dataset.expectedDelta === String(expectedDelta), `${shopId} delta (${x},${y})`);
          if (x === 0 && y === 0) {
            // Test X cancel button first
            dlg.querySelector('.gateCloseBtn').click();
            expect(!dlg.open && !document.querySelector('dialog.fishShopGate[open]'), `Gate closed on X (open=${dlg.open})`);
            expect(!document.querySelector('dialog.shopScreen[open]'), 'No shop on X cancel');
            expect(state.crew.food === 3, 'No food penalty on cancel');
          } else {
            dlg.querySelector(`.gateChoices button[data-delta="${expectedDelta}"]`).click();
            const s = document.querySelector('dialog.shopScreen.fishShop[open]');
            expect(s && s.open && s.dataset.shopId === shopId && s.dataset.shopMode === 'map', `${shopId} entered on right answer`);
            s.querySelector('.menuBack').click();
            expect(!s.open && !document.querySelector('dialog.shopScreen[open]'), `${shopId} closed on Back`);
            expect(shipEl?.getAttribute('transform') === shipBefore, `${shopId} ship preserved`);
          }
        }
      }
    }

    // 2. Wrong answer penalty & food floor (3 -> 2 -> 1 -> 0 -> 0) on Food Shop
    for (const expectedAfter of [2, 1, 0, 0]) {
      forcedX = 0; forcedY = 1; pickStep = 0; // expected right=1, pick wrong=0
      spoken.length = 0;
      saveCalls = 0;
      document.getElementById('foodShopBtn').click();
      const dlg = document.querySelector('dialog.fishShopGate[open]');
      dlg.querySelector('.gateChoices button[data-delta="0"]').click();
      dlg.querySelector('.gateChoices button[data-delta="2"]').click();
      expect(!document.querySelector('dialog.shopScreen[open]'), 'Wrong turn blocks shop');
      expect(spoken[spoken.length - 1] === wrongLine, `Exact wrong-turn Thai speech (got=${JSON.stringify(spoken)})`);
      expect(state.crew.food === expectedAfter, `Food floor ${expectedAfter}, got ${state.crew.food}`);
      expect(parseFloat(document.getElementById('foodCount').textContent) === expectedAfter, 'HUD food updated');
      expect(saveCalls === 1, 'Wrong turn saved once');
      const saved = JSON.parse(localStorage.getItem(key));
      expect(saved.crew.food === expectedAfter, 'Saved food matches');
    }

    // 3. Test Food Shop speech delay + exit cancellation + no reopen duplicate
    state.crew.food = 9;
    state.coins = 25;
    origWrite(state);
    forcedX = 0; forcedY = 0; pickStep = 0; forcedRateIdx = 1; // X=4
    spoken.length = 0;
    document.getElementById('foodShopBtn').click();
    document.querySelector('dialog.fishShopGate[open] .gateChoices button[data-delta="0"]').click();
    const sEarly = document.querySelector('dialog.shopScreen.foodShop[open]');
    expect(sEarly.dataset.conversionRate === '4', 'Food rate X=4');
    // Immediately close before 1s greeting fires
    sEarly.querySelector('.menuBack').click();
    await waitMs(1150);
    const greetLine = 'จะเอาขนมปังกี่ชิ้นดีครับ วันนี้ 1 เหรียญทองแลกขนมปังได้ 4 ชิ้น';
    expect(!spoken.includes(greetLine), 'Cancelled greeting must not speak after exit');

    // Reopen with X=4 and wait for 1s greeting (verify single speech)
    spoken.length = 0;
    forcedX = 0; forcedY = 0; pickStep = 0; forcedRateIdx = 1;
    document.getElementById('foodShopBtn').click();
    document.querySelector('dialog.fishShopGate[open] .gateChoices button[data-delta="0"]').click();
    const s = document.querySelector('dialog.shopScreen.foodShop[open]');
    await waitMs(1150);
    const greetMatches = spoken.filter(t => t === greetLine).length;
    expect(greetMatches === 1, `Expected 1 greeting speech, got ${greetMatches}`);

    // 4. Verify Gemini bakery image loaded & geometry/chalkboard/no-overlap
    const img = s.querySelector('.fishShopScene img');
    expect(img && img.getAttribute('src') === 'art/food-shop.png', 'Bakery image src');
    if (!img.complete) await new Promise(r => { img.onload = r; img.onerror = r; });
    expect(img.naturalWidth === 1344 && img.naturalHeight === 756, `Bakery image loaded (${img.naturalWidth}x${img.naturalHeight})`);
    expect(s.querySelectorAll('.chalkCoin').length === 1 && s.querySelectorAll('.chalkBread').length === 4, 'Chalkboard 1 coin for 4 bread');

    const back = s.querySelector('.menuBack');
    const inv = s.querySelector('.fishShopInventory');
    const totals = s.querySelector('.fishShopTotals');
    const board = s.querySelector('.fishShopBoard');
    const bal = s.querySelector('.fishShopBalance');
    const ctrls = s.querySelector('.fishShopControls');
    const totalKids = [...totals.children];
    expect(totalKids[0].dataset.currency === 'coin' && totalKids[1].dataset.currency === 'food' && totalKids[2].classList.contains('fishShopDeal'),
      'Totals order coin -> bread -> Deal');
    expect(inv.querySelector('[data-inv]').dataset.inv === 'coin', 'Coin inventory first');
    const cards = [...ctrls.children];
    expect(cards.map(c=>c.dataset.shopControl).join() === 'coin-1,food-1,food-5', 'Coin and bread controls');
    expect(cards[0].offsetLeft < cards[1].offsetLeft && cards[1].offsetLeft < cards[2].offsetLeft, 'Control positions');
    expect(!rectsOverlap(inv.getBoundingClientRect(), totals.getBoundingClientRect()), 'Inv & totals no overlap');
    expect(!rectsOverlap(inv.getBoundingClientRect(), back.getBoundingClientRect()), 'Inv & back no overlap');
    expect(!rectsOverlap(board.getBoundingClientRect(), totals.getBoundingClientRect()), 'Board & totals no overlap');
    expect(!rectsOverlap(board.getBoundingClientRect(), bal.getBoundingClientRect()), 'Board & balance no overlap');
    expect(!rectsOverlap(board.getBoundingClientRect(), ctrls.getBoundingClientRect()), 'Board & controls no overlap');

    const clickStep = (id, act, n) => {
      const b = s.querySelector(`[data-shop-control="${id}"] .shopStepBtn.${act}`);
      for (let i = 0; i < n; i++) b.click();
    };
    const deal = s.querySelector('.fishShopDeal');

    // 5. Invalid / zero guards on Food Shop (X=4)
    clickStep('coin-1', 'plus', 2);
    deal.click();
    expect(s.dataset.dealResult === 'rejected-zero-food', 'Reject zero food');
    expect(bal.dataset.tilt === 'coin-heavy' && bal.dataset.tiltRole === 'input-heavy', 'Zero-food tilt coin-heavy/input-heavy');
    expect(inv.dataset.animState === 'idle', 'No spin on zero food');

    clickStep('coin-1', 'minus', 2);
    clickStep('food-1', 'plus', 2);
    deal.click();
    expect(s.dataset.dealResult === 'rejected-zero-coin', 'Reject zero coin');
    expect(bal.dataset.tilt === 'food-heavy' && bal.dataset.tiltRole === 'output-heavy', 'Zero-coin tilt food-heavy/output-heavy');

    expect(state.coins === 25 && state.crew.food === 9, 'No state mutation on rejects');

    // Reset controls and verify stock cap
    clickStep('food-1', 'minus', 2);
    clickStep('coin-1', 'plus', 30); // stock=25 -> caps at 25
    expect(s.querySelector('[data-total="coin"]').textContent === '25', 'Coin input capped at stock 25');
    clickStep('food-5', 'plus', 21);
    deal.click();
    expect(s.dataset.dealResult === 'rejected-stock' && s.querySelector('.tradeError'), 'Cannot afford extra coin');
    expect(state.coins === 25 && state.crew.food === 9 && !s.querySelector('.shopPenalty'), 'Rejected trade costs nothing');
    s.querySelector('.menuBack').click();

    // 6. Real Food Shop trade cases across rates X=3,4,5 (exact, excess, short + reel carry/borrow + hold 1s + auto-return)
    async function runFoodTrade(rateVal, coinsStart, foodStart, reqBread, offCoins, expTilt, expRole, expCoinsAfter, expFoodAfter) {
      state.coins = coinsStart;
      state.crew.food = foodStart;
      origWrite(state);
      syncTestHud();
      forcedRateIdx = rateVal - 3;
      forcedX = 0; forcedY = 0; pickStep = 0;
      saveCalls = 0;
      document.getElementById('foodShopBtn').click();
      document.querySelector('dialog.fishShopGate[open] .gateChoices button[data-delta="0"]').click();
      const sc = document.querySelector('dialog.shopScreen.foodShop[open]');
      expect(sc.dataset.conversionRate === String(rateVal), `Rate ${rateVal}`);
      expect(sc.querySelector('[data-inv-value="food"]').textContent === String(foodStart), 'Init inv food');
      expect(sc.querySelector('[data-inv-value="coin"]').textContent === String(coinsStart), 'Init inv coin');
      const cs = (id, act, n) => {
        const b = sc.querySelector(`[data-shop-control="${id}"] .shopStepBtn.${act}`);
        for (let i = 0; i < n; i++) b.click();
      };
      cs('food-5', 'plus', Math.floor(reqBread / 5));
      cs('food-1', 'plus', reqBread % 5);
      cs('coin-1', 'plus', offCoins);
      // A failed write must leave the live wallet and offer intact for a retry.
      const before = localStorage.getItem(key);
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = () => { throw Error('quota'); };
      try {
        sc.querySelector('.fishShopDeal').click();
        expect(sc.open && sc.querySelector('.tradeError'), 'Failed trade reports error');
        expect(!sc.querySelector('.shopPenalty'), 'Failed write shows no penalty');
        expect(state.coins === coinsStart && state.crew.food === foodStart, 'No partial changes on failed trade');
        expect(localStorage.getItem(key) === before && !sc.dataset.dealLocked, 'No save or lock');
        expect(sc.querySelector('.fishShopInventory').dataset.animState !== 'spinning', 'No success reels');
      } finally {
        Storage.prototype.setItem = set;
      }
      saveCalls = 0;
      const t0 = Date.now();
      sc.querySelector('.fishShopDeal').click();

      expect(saveCalls === 1, 'Trade saved once');
      const penalty = sc.querySelector('.shopPenalty');
      const diff = reqBread - offCoins * rateVal;
      expect(!!penalty === (diff !== 0), 'Only mismatches show penalty');
      if (penalty) {
        expect(penalty.dataset.currency === (diff > 0 ? 'coin' : 'food'), 'Penalty currency');
        expect(penalty.textContent === '−' + (diff > 0 ? 1 : -diff), 'Penalty amount');
        const iconSize = parseFloat(getComputedStyle(penalty.querySelector('svg')).width);
        expect(Math.abs(iconSize - Math.min(innerWidth,innerHeight)*.3)<1, 'Icon is 30vmin');
        expect(getComputedStyle(penalty.firstElementChild).color === 'rgb(206, 36, 27)', 'Red penalty');
      }
      const b = sc.querySelector('.fishShopBalance');
      expect(b.dataset.tilt === expTilt && b.dataset.tiltRole === expRole, `Tilt got ${b.dataset.tilt}/${b.dataset.tiltRole} expected ${expTilt}/${expRole}`);
      expect(sc.querySelector('[data-total="coin"]').textContent === String(offCoins), 'Coins unchanged');
      expect(sc.querySelector('[data-total="food"]').textContent === String(expFoodAfter-foodStart), 'Adjusted bread display');
      const iv = sc.querySelector('.fishShopInventory');
      expect(iv.dataset.animState === 'spinning', 'Spinning started');
      const fv = sc.querySelector('[data-inv-value="food"]');
      const cv = sc.querySelector('[data-inv-value="coin"]');
      expect(fv.dataset.reelDir === 'up' && fv.dataset.reelFrom === String(foodStart) && fv.dataset.reelTo === String(expFoodAfter), 'Food reel UP');
      expect(cv.dataset.reelDir === 'down' && cv.dataset.reelFrom === String(coinsStart) && cv.dataset.reelTo === String(expCoinsAfter), 'Coin reel DOWN');

      // Duplicate clicks during spin ignored
      sc.querySelector('.fishShopDeal').click();
      cs('food-1', 'plus', 1);
      expect(state.coins === expCoinsAfter && state.crew.food === expFoodAfter && saveCalls === 1, 'No dup during spin');

      while (iv.dataset.animState === 'spinning' && Date.now() - t0 < 2000) await waitMs(30);
      expect(iv.dataset.animState === 'holding', 'Entered holding state');
      expect(!sc.querySelector('.shopPenalty'), 'Penalty cleared before hold');
      expect(fv.textContent === String(expFoodAfter) && cv.textContent === String(expCoinsAfter), 'Static final values');
      sc.querySelector('.fishShopDeal').click();
      expect(saveCalls === 1, 'No dup during hold');
      const hs = Number(sc.dataset.holdStartedAt);
      while (sc.open && Date.now() - hs < 2000) await waitMs(40);
      const elapsed = Date.now() - hs;
      expect(!sc.open && elapsed >= 950, `Auto-return after ~1s hold (${elapsed}ms)`);
      const saved = JSON.parse(localStorage.getItem(key));
      expect(saved.coins === expCoinsAfter && saved.crew.food === expFoodAfter, 'Saved balances match');
      expect(document.getElementById('coinCount').textContent === String(expCoinsAfter), 'HUD coins match');
      expect(parseFloat(document.getElementById('foodCount').textContent) === expFoodAfter, 'HUD food match');
      expect(shipEl?.getAttribute('transform') === shipBefore, 'Ship preserved');
    }
    function syncTestHud() {
      document.getElementById('coinCount').textContent = String(state.coins);
      document.getElementById('fishCount').textContent = String(state.crew.fish);
      document.getElementById('foodCount').textContent = String(state.crew.food);
    }

    await runFoodTrade(3, 12, 9, 6, 2, 'balanced', 'balanced', 10, 15);
    await runFoodTrade(4, 12, 5, 6, 1, 'food-heavy', 'output-heavy', 10, 9);
    await runFoodTrade(5, 12, 8, 4, 1, 'coin-heavy', 'input-heavy', 11, 12);

    // 7. Quick Fish Shop real trade regression (X=2, carry coins 9->11, borrow fish 12->7)
    state.coins = 9; state.crew.fish = 12; state.crew.food = 4; origWrite(state); syncTestHud();
    forcedRateIdx = 0; forcedX = 0; forcedY = 0; pickStep = 0; saveCalls = 0;
    document.getElementById('fishShopBtn').click();
    document.querySelector('dialog.fishShopGate[open] .gateChoices button[data-delta="0"]').click();
    const fs = document.querySelector('dialog.shopScreen.fishShop[open]');
    expect(fs.dataset.shopId === 'fish' && !fs.classList.contains('foodShop'), 'Fish shop class/id');
    expect(fs.querySelectorAll('.chalkFish').length === 2, 'Fish chalkboard has 2 fish');
    const fi = fs.querySelector('.fishShopScene img');
    if (!fi.complete) await new Promise(r => { fi.onload = r; fi.onerror = r; });
    expect(fi.naturalWidth === 1344 && fi.naturalHeight === 756, 'Fish image loaded');
    fs.querySelector('[data-shop-control="coin-1"] .shopStepBtn.plus').click();
    fs.querySelector('[data-shop-control="coin-1"] .shopStepBtn.plus').click();
    fs.querySelector('[data-shop-control="coin-1"] .shopStepBtn.plus').click(); // C=3
    fs.querySelector('[data-shop-control="fish-5"] .shopStepBtn.plus').click(); // F=5 (short!)
    fs.querySelector('.fishShopDeal').click();
    expect(saveCalls === 1, 'Fish trade saved once');
    expect(fs.querySelector('.shopPenalty[data-currency="coin"]').textContent === '−1', 'Lost one coin');
    expect(fs.querySelector('.fishShopBalance').dataset.tilt === 'coin-heavy', 'Fish short tilt coin-heavy');
    expect(fs.querySelector('.fishShopBalance').dataset.tiltRole === 'output-heavy', 'Fish short tiltRole output-heavy');
    expect(fs.querySelector('[data-inv-value="coin"]').dataset.reelDir === 'up', 'Fish shop coin reel UP');
    expect(fs.querySelector('[data-inv-value="fish"]').dataset.reelDir === 'down', 'Fish shop fish reel DOWN');
    while (fs.open) await waitMs(40);
    expect(state.coins === 11 && state.crew.fish === 7, 'Fish trade final balances');
    expect(shipEl?.getAttribute('transform') === shipBefore, 'Ship preserved after Fish Shop');
    expect(errs.length === 0, 'Zero JS errors');

    done(true, 'All 16x2 pairs, cancel, wrong-turn(3->0), speech delay/cancel/no-dup, bakery image 1344x756, layout no-overlap, invalid/insufficient guards, stock cap, Food exact/excess/short reels+hold+return, Fish regression');
  } catch (e) {
    done(false, e.message);
  }
});
