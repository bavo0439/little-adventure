window.addEventListener('load', async () => {
  const errs = [];
  window.onerror = (m, s, l) => errs.push(m + ' ' + s + ':' + l);
  const done = (ok, msg) => {
    const el = document.createElement('div');
    el.id = 'testResult';
    el.textContent = (ok ? 'PASS: ' : 'FAIL: ') + msg + (errs.length ? ' | ERRS: ' + errs.join('; ') : '');
    document.body.append(el);
  };
  const expect = (v, msg) => { if (!v) throw Error(msg); };
  const wrongLine = 'กัปตันครับ เพราะเราเลี้ยวผิดทาง เราเสียเสบียง 1 ลัง';
  try {
    localStorage.removeItem(key);
    const spoken = [];
    let hushCount = 0;
    speak = t => spoken.push(t);
    hush = () => { hushCount++; };
    let saveCalls = 0;
    const origWrite = SaveManager.write;
    SaveManager.write = data => { saveCalls++; return origWrite(data); };

    const ship = document.getElementById('ship');
    const shipBefore = ship ? ship.getAttribute('transform') : null;
    const expectedSpeakerPath = strokes['🔊'];

    const shops = [
      { id: 'fish', btnId: 'fishShopBtn' },
      { id: 'food', btnId: 'foodShopBtn' }
    ];

    for (const shop of shops) {
      // 1. Normal mode: no replay button, cues hidden initially, 1st wrong disables + missedPicture red X + reveals cues
      state = { ...fresh('normal'), coins: 12, compasses: 2, crew: { fish: 6, food: 3, round: 1 } };
      origWrite(state);
      CurrencyManager.refreshHUD();
      spoken.length = 0; saveCalls = 0;

      document.getElementById(shop.btnId).click();
      let dlg = document.querySelector('dialog.fishShopGate[open]');
      expect(dlg, shop.id + ' gate opened');
      expect(dlg.dataset.wrongCount === '0', shop.id + ' initial wrongCount=0');
      expect(!dlg.querySelector('.gateReplayBtn'), shop.id + ' normal mode no replay');
      expect(!dlg.querySelector('.gateStatus') && !dlg.textContent.includes('ลองอีกครั้ง'), shop.id + ' no retry text');
      expect(dlg.querySelector('.answers.gateChoices'), shop.id + ' reuses .answers class');

      const orderBefore = [...dlg.querySelectorAll('.gateChoices button')].map(b => b.dataset.delta).join(',');
      for (const d of [0, 1, 2, 3]) {
        const cue = dlg.querySelector(`.gateChoiceCue[data-cue-delta="${d}"]`);
        expect(cue && getComputedStyle(cue).display === 'none', shop.id + ' cue hidden initially ' + d);
      }

      const qText = dlg.querySelector('.gateQuestion').textContent;
      const expDelta = Number(dlg.dataset.expectedDelta);
      const wrongDelta = (expDelta + 1) % 4;
      const wrongBtn = dlg.querySelector(`button[data-delta="${wrongDelta}"]`);

      // First wrong answer
      wrongBtn.click();
      expect(dlg.open, shop.id + ' stays open after 1st wrong');
      expect(dlg.dataset.wrongCount === '1' && dlg.dataset.retry === 'true', shop.id + ' retry state set');
      expect(dlg.querySelector('.gateQuestion').textContent === qText, shop.id + ' question unchanged');
      expect([...dlg.querySelectorAll('.gateChoices button')].map(b => b.dataset.delta).join(',') === orderBefore, shop.id + ' choice order unchanged');
      expect(!dlg.textContent.includes('ลองอีกครั้ง'), shop.id + ' still no retry text after 1st wrong');
      expect(wrongBtn.disabled === true, shop.id + ' wrong choice disabled immediately');
      expect(wrongBtn.classList.contains('missedPicture'), shop.id + ' wrong choice has missedPicture class');
      const afterBg = getComputedStyle(wrongBtn, '::after').backgroundImage;
      expect(afterBg.includes('rgb(204, 48, 54)'), shop.id + ' missedPicture ::after red X applied, got: ' + afterBg);
      expect(getComputedStyle(wrongBtn).opacity === '1', shop.id + ' missedPicture opacity stays 1');
      expect(state.crew.food === 3 && saveCalls === 0 && !spoken.includes(wrongLine), shop.id + ' no penalty on 1st wrong');

      // All 4 ship+arrow cues revealed automatically
      for (const d of [0, 1, 2, 3]) {
        const cue = dlg.querySelector(`.gateChoiceCue[data-cue-delta="${d}"]`);
        expect(getComputedStyle(cue).display !== 'none', shop.id + ' cue revealed after 1st wrong ' + d);
      }

      // Repeat click / dispatch on SAME disabled wrong choice must NOT consume 2nd attempt
      wrongBtn.click();
      wrongBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(dlg.open && dlg.dataset.wrongCount === '1' && state.crew.food === 3 && saveCalls === 0, shop.id + ' disabled wrong choice ignores repeat tap');

      // Correct on 2nd attempt enters shop without penalty
      dlg.querySelector(`button[data-delta="${expDelta}"]`).click();
      expect(!dlg.open, shop.id + ' gate closed on 2nd correct');
      const screen = document.querySelector('dialog.shopScreen[open]');
      expect(screen && screen.dataset.shopId === shop.id, shop.id + ' entered shop on 2nd correct');
      expect(state.crew.food === 3, shop.id + ' no food loss on 2nd correct');
      screen.close();
      expect((ship ? ship.getAttribute('transform') : null) === shipBefore, shop.id + ' ship preserved');

      // 2. Two DIFFERENT wrong answers deduct 1 Food once, play line, close to map
      spoken.length = 0; saveCalls = 0;
      document.getElementById(shop.btnId).click();
      dlg = document.querySelector('dialog.fishShopGate[open]');
      const wA = (Number(dlg.dataset.expectedDelta) + 1) % 4;
      const wB = (Number(dlg.dataset.expectedDelta) + 2) % 4;
      dlg.querySelector(`button[data-delta="${wA}"]`).click();
      expect(dlg.open && dlg.querySelector(`button[data-delta="${wA}"]`).disabled, shop.id + ' first wrong disabled');
      dlg.querySelector(`button[data-delta="${wB}"]`).click();
      expect(!dlg.open && !document.querySelector('dialog.shopScreen[open]'), shop.id + ' closed after 2nd distinct wrong');
      expect(state.crew.food === 2 && document.getElementById('foodCount').textContent === '2.0', shop.id + ' food 3->2');
      expect(JSON.parse(localStorage.getItem(key)).crew.food === 2 && saveCalls === 1, shop.id + ' saved once food=2');
      expect(spoken[spoken.length - 1] === wrongLine, shop.id + ' exact penalty line spoken');

      // 3. Food at 0 floor
      state.crew.food = 0; origWrite(state); CurrencyManager.refreshHUD();
      spoken.length = 0;
      document.getElementById(shop.btnId).click();
      dlg = document.querySelector('dialog.fishShopGate[open]');
      dlg.querySelector(`button[data-delta="${(Number(dlg.dataset.expectedDelta)+1)%4}"]`).click();
      dlg.querySelector(`button[data-delta="${(Number(dlg.dataset.expectedDelta)+3)%4}"]`).click();
      expect(!dlg.open && state.crew.food === 0 && spoken[spoken.length - 1] === wrongLine, shop.id + ' food floor 0 ok');

      // 4. Cancel after 1 wrong & reopen resets disabled/missedPicture/cues
      state.crew.food = 4; origWrite(state); CurrencyManager.refreshHUD();
      document.getElementById(shop.btnId).click();
      dlg = document.querySelector('dialog.fishShopGate[open]');
      const wc = (Number(dlg.dataset.expectedDelta) + 1) % 4;
      dlg.querySelector(`button[data-delta="${wc}"]`).click();
      dlg.querySelector('.gateCloseBtn').click();
      document.getElementById(shop.btnId).click();
      dlg = document.querySelector('dialog.fishShopGate[open]');
      expect(dlg.dataset.wrongCount === '0' && !dlg.querySelector('.missedPicture') && !dlg.querySelector('.gateChoices button[disabled]'), shop.id + ' reopen resets missedPicture & disabled');
      expect(getComputedStyle(dlg.querySelector('.gateChoiceCue[data-cue-delta="0"]')).display === 'none', shop.id + ' reopen hides cues');
      dlg.querySelector('.gateCloseBtn').click();

      // 5. Easy mode replay reuses existing speaker icon & computed styles match #gate button
      state.difficulty = 'easy';
      spoken.length = 0; saveCalls = 0;
      document.getElementById(shop.btnId).click();
      dlg = document.querySelector('dialog.fishShopGate[open]');
      const rBtn = dlg.querySelector('.gateReplayBtn');
      expect(rBtn && rBtn.textContent.trim() === 'ฟังอีกครั้ง', shop.id + ' easy replay label is ฟังอีกครั้ง');
      const iconPath = rBtn.querySelector('svg.actionIcon path');
      expect(iconPath && iconPath.getAttribute('d') === expectedSpeakerPath, shop.id + ' easy replay uses existing speaker SVG');
      expect(dlg.querySelectorAll('.gateControls button').length === 1, shop.id + ' no extra 2nd button');

      // Computed style parity check against #gate button ('ฟังอีกครั้ง')
      const rCs = getComputedStyle(rBtn);
      const rIconCs = getComputedStyle(rBtn.querySelector('svg.actionIcon'));
      const dRect = dlg.getBoundingClientRect();
      expect(dRect.left >= 0 && dRect.right <= window.innerWidth + 1, shop.id + ' dialog fits horizontally');
      expect(dRect.top >= 0 && dRect.bottom <= window.innerHeight + 1, shop.id + ' dialog fits vertically');
      expect(rCs.backgroundColor === 'rgb(20, 118, 111)', shop.id + ' replay bg #14766f got ' + rCs.backgroundColor);
      expect(rCs.borderRadius === '12px', shop.id + ' replay radius 12px got ' + rCs.borderRadius);
      expect(rCs.borderTopWidth === '0px', shop.id + ' replay no border got ' + rCs.borderTopWidth);
      expect(rCs.boxShadow === 'none', shop.id + ' replay no shadow got ' + rCs.boxShadow);
      expect(rIconCs.width === rIconCs.height && parseFloat(rIconCs.width) >= 18, shop.id + ' replay icon scales with em got ' + rIconCs.width);

      // Verify no clipping or overlap on question, choice labels, or close button
      const closeRect = dlg.querySelector('.gateCloseBtn').getBoundingClientRect();
      const qRect = dlg.querySelector('.gateQuestion').getBoundingClientRect();
      expect(closeRect.right <= dRect.right && closeRect.top >= dRect.top, shop.id + ' close button inside dialog');
      expect(qRect.top >= closeRect.bottom - 2, shop.id + ' question clears close button (qTop=' + qRect.top + ' closeBottom=' + closeRect.bottom + ')');
      for (const b of dlg.querySelectorAll('.gateChoices button')) {
        const br = b.getBoundingClientRect();
        expect(br.right <= dRect.right + 1 && br.bottom <= dRect.bottom + 1, shop.id + ' choice inside dialog');
      }

      const eq = dlg.querySelector('.gateQuestion').textContent;
      const ew = (Number(dlg.dataset.expectedDelta) + 1) % 4;
      dlg.querySelector(`button[data-delta="${ew}"]`).click();
      spoken.length = 0;
      rBtn.click();
      expect(spoken.length === 1 && spoken[0] === eq && dlg.dataset.wrongCount === '1', shop.id + ' replay keeps q & attempt count');
      dlg.querySelector('.gateCloseBtn').click();
    }

    // 6. Chest picture-choice regression: still uses disabled + missedPicture red X and speaker SVG
    state.difficulty = 'easy';
    const chest = { count: 0, replays: {}, imageRetry: { index: 0, order: ['A', 'B', 'C', 'D'], wrong: 1 } };
    const chestQ = {
      id: 'reg-img', skill: 'pattern', level: 1, q: 'ทดสอบภาพ',
      a: ['A', 'B', 'C', 'D'], k: 0,
      images: ['star', 'moon', 'sun', 'cloud'], labels: ['A', 'B', 'C', 'D']
    };
    quiz(chestQ, 'ทดสอบ', () => {}, '◯', chest);
    const chestWrong = gate.querySelector('.answers button.missedPicture');
    expect(chestWrong && chestWrong.disabled, 'chest regression: wrong image choice disabled with missedPicture');
    const chestAfter = getComputedStyle(chestWrong, '::after').backgroundImage;
    expect(chestAfter.includes('rgb(204, 48, 54)'), 'chest regression: red X ::after intact');
    const chestReplay = [...gate.querySelectorAll('button')].find(b => b.textContent.trim() === 'ฟังซ้ำ');
    expect(chestReplay && chestReplay.querySelector('svg.actionIcon path')?.getAttribute('d') === expectedSpeakerPath, 'chest regression: Easy replay uses speaker SVG');

    // Capture exact dialog button computed styles from standard #gate ('ฟังอีกครั้ง') as in reference screenshot
    box('ทดสอบ', [['ฟังอีกครั้ง', () => {}]]);
    const refReplay = [...gate.querySelectorAll('button')].find(b => b.textContent.trim() === 'ฟังอีกครั้ง');
    const gCs = getComputedStyle(refReplay);
    const gIconCs = getComputedStyle(refReplay.querySelector('svg.actionIcon'));
    gate.close();

    // Compare shop replay computed styles directly against chestReplay (#gate)
    document.getElementById('fishShopBtn').click();
    const sDlg = document.querySelector('dialog.fishShopGate[open]');
    const sReplay = sDlg.querySelector('.gateReplayBtn');
    const sCs = getComputedStyle(sReplay);
    const sIconCs = getComputedStyle(sReplay.querySelector('svg.actionIcon'));
    expect(sCs.fontSize === gCs.fontSize, 'fontSize parity: shop=' + sCs.fontSize + ' vs gate=' + gCs.fontSize);
    expect(sCs.fontWeight === gCs.fontWeight, 'fontWeight parity: shop=' + sCs.fontWeight + ' vs gate=' + gCs.fontWeight);
    expect(sCs.backgroundColor === gCs.backgroundColor, 'bg parity: shop=' + sCs.backgroundColor + ' vs gate=' + gCs.backgroundColor);
    expect(sCs.borderRadius === gCs.borderRadius, 'radius parity: shop=' + sCs.borderRadius + ' vs gate=' + gCs.borderRadius);
    expect(sCs.boxShadow === gCs.boxShadow, 'shadow parity: shop=' + sCs.boxShadow + ' vs gate=' + gCs.boxShadow);
    expect(Math.abs(parseFloat(sIconCs.width) - parseFloat(gIconCs.width)) < 0.05, 'iconWidth parity: shop=' + sIconCs.width + ' vs gate=' + gIconCs.width);
    expect(Math.abs(parseFloat(sIconCs.marginInlineEnd) - parseFloat(gIconCs.marginInlineEnd)) < 0.05, 'iconGap parity: shop=' + sIconCs.marginInlineEnd + ' vs gate=' + gIconCs.marginInlineEnd);
    const styleReport = `font=${sCs.fontSize}/${sCs.fontWeight} bg=${sCs.backgroundColor} rad=${sCs.borderRadius} icon=${sIconCs.width} gap=${sIconCs.marginInlineEnd} pad=${sCs.paddingTop} ${sCs.paddingRight}`;
    sDlg.querySelector('.gateCloseBtn').click();

    done(errs.length === 0, 'Fish & Food gates + chest parity OK | ' + styleReport);
  } catch (e) {
    done(false, e.message);
  }
});
