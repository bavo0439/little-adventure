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
    const clickBackAndWait = async (d) => {
      d.querySelector('.menuBack').click();
      await new Promise(res => setTimeout(res, 100));
    };
    const MAIN_KEY = 'pirate-paper-v3';
    const rectsOverlap = (a, b, pad = 1) =>
      !(a.right <= b.left + pad || a.left >= b.right - pad || a.bottom <= b.top + pad || a.top >= b.bottom - pad);

    // 1. Seed a synthetic real voyage save (completely disposable profile).
    const baseSave = fresh('normal');
    baseSave.coins = 7;
    baseSave.compasses = 2;
    baseSave.crew = { fish: 15, food: 3, extraTag: 'keep-me' };
    baseSave.life = 4;
    baseSave.n = 1;
    baseSave.x = 321;
    baseSave.y = 654;
    baseSave.seen = [0, 1];
    baseSave.customSetting = 'untouched';
    localStorage.setItem(MAIN_KEY, JSON.stringify(baseSave));

    // Confirm we are in Advanced mode (isolated from real save).
    expect(Advanced.active === true, 'must run in Advanced mode');

    // Navigate Advanced -> Shops -> God Mode
    const shopsBtn = Array.from(gate.querySelectorAll('button')).find(b => b.textContent.trim() === 'Shops');
    expect(shopsBtn, 'Shops button exists in Advanced home');
    shopsBtn.click();

    const godBtn = Array.from(gate.querySelectorAll('button')).find(b => b.textContent.trim() === 'God Mode');
    expect(godBtn, 'God Mode button exists under Advanced -> Shops');
    godBtn.click();

    const dlg = document.querySelector('dialog.shopScreen.godMode');
    expect(dlg && dlg.open, 'God Mode dialog opened');

    // 2. Check exact vertical order and row structure: minus left of icon, plus right of icon, numeric amount
    const rows = Array.from(dlg.querySelectorAll('.godModeRow'));
    expect(rows.length === 4, 'must have exactly 4 rows');
    const order = rows.map(r => r.dataset.currency);
    expect(JSON.stringify(order) === JSON.stringify(['coins','compasses','fish','food']), 'wrong order: ' + order.join(','));

    let prevBottom = -1;
    for (const r of rows) {
      const minus = r.querySelector('.godModeStepBtn.minus');
      const icon = r.querySelector('.godModeIcon svg');
      const plus = r.querySelector('.godModeStepBtn.plus');
      const amt = r.querySelector('.godModeAmount');
      expect(minus && icon && plus && amt, 'row missing element: ' + r.dataset.currency);
      const rm = minus.getBoundingClientRect();
      const ri = icon.getBoundingClientRect();
      const rp = plus.getBoundingClientRect();
      const ra = amt.getBoundingClientRect();
      expect(rm.right <= ri.left + 2, 'minus must be left of icon: ' + r.dataset.currency);
      expect(ri.right <= rp.left + 2, 'plus must be right of icon: ' + r.dataset.currency);
      expect(ra.width > 0 && ra.height > 0, 'amount visible: ' + r.dataset.currency);
      expect(!rectsOverlap(rm, ri) && !rectsOverlap(ri, rp) && !rectsOverlap(rp, ra), 'row overlap: ' + r.dataset.currency);
      const rowRect = r.getBoundingClientRect();
      expect(rowRect.top >= prevBottom - 1, 'rows must be stacked vertically');
      prevBottom = rowRect.bottom;
    }

    const saveBtn = dlg.querySelector('.godModeSaveBtn');
    const statusEl = dlg.querySelector('.godModeStatus');
    const backBtn = dlg.querySelector('.menuBack');
    expect(saveBtn && backBtn && statusEl, 'Save, Back, status elements present');
    const sr = saveBtn.getBoundingClientRect();
    expect(sr.width > 0 && sr.height > 0, 'Save button visible');
    expect(sr.bottom <= window.innerHeight + 400, 'Save button laid out properly');

    // 3. Initial balances match real main voyage save
    const getAmt = k => Number(dlg.querySelector(`[data-amount="${k}"]`).textContent);
    expect(getAmt('coins') === 7, 'initial coins=7');
    expect(getAmt('compasses') === 2, 'initial compasses=2');
    expect(getAmt('fish') === 15, 'initial fish=15');
    expect(getAmt('food') === 3, 'initial food=3');

    // 4. Local edits (+/- step 1, zero floor) do NOT write to localStorage, Back discards
    const clickStep = (k, kind, times = 1) => {
      const btn = dlg.querySelector(`.godModeRow[data-currency="${k}"] .godModeStepBtn.${kind}`);
      for (let i = 0; i < times; i++) btn.click();
    };
    clickStep('coins', 'plus', 3); // 7 -> 10
    clickStep('compasses', 'minus', 5); // 2 -> 0 (floor 0)
    expect(getAmt('coins') === 10, 'edited coins=10');
    expect(getAmt('compasses') === 0, 'compasses floored at 0');
    expect(statusEl.dataset.kind === 'dirty', 'dirty status shown');
    function chooseGear(screen,slot,id){
      const menu=screen.querySelector('.godModeGear');
      menu.open=true;
      const select=menu.querySelector('select[name="'+slot+'"]');
      expect(select.options.length===4 && !select.disabled,'four choices '+slot);
      select.value=id;
      expect(select.value===id,'valid option '+id);
      select.dispatchEvent(new Event('change'));
      const mirror=menu.querySelector('.pirateMirrorSvg');
      expect(mirror.dataset[slot]===id,'preview updates '+slot);
      const bounds=mirror.getBoundingClientRect();
      expect(bounds.width>0 && bounds.right<=select.getBoundingClientRect().left,'mirror alongside choices');
    }
    chooseGear(dlg,'weapon','wooden');
    const beforeBack = JSON.parse(localStorage.getItem(MAIN_KEY));
    expect(!beforeBack.wardrobe,'no auto unlock');
    expect(beforeBack.coins === 7 && beforeBack.compasses === 2, 'edits must not auto-save before Save click');
    backBtn.click();
    await new Promise(r => setTimeout(r, 30));
    expect(!document.querySelector('dialog.shopScreen.godMode'), 'God Mode closed on Back');
    const afterBack = JSON.parse(localStorage.getItem(MAIN_KEY));
    expect(afterBack.coins === 7 && afterBack.compasses === 2 && afterBack.crew.fish === 15 && afterBack.crew.food === 3, 'Back must discard unsaved edits');

    // 5. Reopen, edit all 4, mutate an unrelated field in latest save externally, then Save -> latest unrelated field preserved!
    godBtn.click();
    const dlg2 = document.querySelector('dialog.shopScreen.godMode');
    const clickStep2 = (k, kind, times = 1) => {
      const btn = dlg2.querySelector(`.godModeRow[data-currency="${k}"] .godModeStepBtn.${kind}`);
      for (let i = 0; i < times; i++) btn.click();
    };
    clickStep2('coins', 'plus', 5);      // 7 -> 12
    clickStep2('compasses', 'plus', 4);  // 2 -> 6
    clickStep2('fish', 'minus', 6);      // 15 -> 9
    clickStep2('food', 'plus', 2);       // 3 -> 5

    // Simulate an unrelated change written to real save between opening and pressing Save
    const externalLatest = JSON.parse(localStorage.getItem(MAIN_KEY));
    externalLatest.customSetting = 'updated-later';
    externalLatest.x = 999;
    localStorage.setItem(MAIN_KEY, JSON.stringify(externalLatest));

    dlg2.querySelector('.godModeSaveBtn').click();
    expect(dlg2.querySelector('.godModeStatus').dataset.kind === 'ok', 'success feedback shown');
    const saved = JSON.parse(localStorage.getItem(MAIN_KEY));
    expect(saved.coins === 12 && saved.compasses === 6 && saved.crew.fish === 9 && saved.crew.food === 5, 'all 4 patched correctly');
    expect(saved.crew.extraTag === 'keep-me', 'unrelated crew prop preserved');
    expect(saved.life === 4 && saved.n === 1 && saved.x === 999 && saved.y === 654 && saved.customSetting === 'updated-later', 'latest unrelated progress preserved');
    expect(Array.isArray(saved.seen) && saved.seen.length === 2, 'seen preserved');
    await clickBackAndWait(dlg2);
    expect(!dlg2.open, 'dlg2 closed');

    // 6. Other Advanced shop (Fish Shop dummy) stays completely isolated
    const fishShopBtn = Array.from(gate.querySelectorAll('button')).find(b => b.textContent.trim() === 'Fish Shop');
    fishShopBtn.click();
    const fDlg = document.querySelector('dialog.shopScreen.fishShop');
    expect(fDlg && fDlg.dataset.shopMode === 'dummy', 'Fish Shop under Advanced is dummy');
    fDlg.querySelector('[data-shop-control="coin-1"] .plus').click();
    fDlg.querySelector('[data-shop-control="fish-5"] .plus').click();
    fDlg.querySelector('.fishShopDeal').click();
    const afterAdvFish = JSON.parse(localStorage.getItem(MAIN_KEY));
    expect(afterAdvFish.coins === 12 && afterAdvFish.crew.fish === 9 && afterAdvFish.compasses === 6 && afterAdvFish.crew.food === 5, 'Advanced Fish Shop dummy must not mutate main save');
    await clickBackAndWait(fDlg);
    expect(!fDlg.open, 'fDlg closed');

    godBtn.click();
    const gearDlg=document.querySelector('dialog.godMode[open]');
    const look={outfit:'mate',hat:'captain',weapon:'legend',boots:'captain'};
    for(const [slot,id] of Object.entries(look))chooseGear(gearDlg,slot,id);
    const preview=gearDlg.querySelector('.mirrorHeroHost').innerHTML;
    for(const file of ['outfit-mate','captain-front','weapons/legend-back','boots/captain-left']){
      expect(preview.includes(file+'.png'),'combined preview '+file);
    }
    expect(!JSON.parse(localStorage.getItem(MAIN_KEY)).wardrobe,'preview leaves main save intact');
    const latest=JSON.parse(localStorage.getItem(MAIN_KEY));
    latest.coins=47;
    latest.wardrobe={owned:{boots:['mate']}};
    localStorage.setItem(MAIN_KEY,JSON.stringify(latest));
    gearDlg.querySelector('.godModeSaveBtn').click();
    const granted=JSON.parse(localStorage.getItem(MAIN_KEY));
    expect(granted.coins===47 && granted.wardrobe.owned.boots.includes('mate'),'preserve gold and ownership');
    for(const [slot,id] of Object.entries(look))expect(PirateShopEngine.getEquipped(granted)[slot]===id,'equip '+slot);
    expect(!granted.wardrobe.owned.weapon.includes('wooden'),'Back discards');
    chooseGear(gearDlg,'weapon','none');
    gearDlg.querySelector('.godModeSaveBtn').click();
    expect(JSON.parse(localStorage.getItem(MAIN_KEY)).wardrobe.equipped.weapon==='none','remove sword');
    await clickBackAndWait(gearDlg);
    // 7. Missing save error handling (query last dialog if previous closed asynchronously)
    localStorage.removeItem(MAIN_KEY);
    godBtn.click();
    const dlgMissing = Array.from(document.querySelectorAll('dialog.shopScreen.godMode')).at(-1);
    expect(dlgMissing.querySelector('.godModeStatus').dataset.kind === 'error', 'missing save shows error (got kind=' + dlgMissing.querySelector('.godModeStatus').dataset.kind + ' text=' + dlgMissing.querySelector('.godModeStatus').textContent + ')');
    expect(dlgMissing.querySelector('.godModeSaveBtn').disabled === true, 'Save disabled when missing');
    expect(localStorage.getItem(MAIN_KEY) === null, 'missing save does not create save');
    await clickBackAndWait(dlgMissing);

    // 8. Corrupt save error handling (does not overwrite corrupt string)
    localStorage.setItem(MAIN_KEY, '{not-valid-json');
    godBtn.click();
    const dlgCorrupt = Array.from(document.querySelectorAll('dialog.shopScreen.godMode')).at(-1);
    expect(dlgCorrupt.querySelector('.godModeStatus').dataset.kind === 'error', 'corrupt save shows error');
    expect(dlgCorrupt.querySelector('.godModeSaveBtn').disabled === true, 'Save disabled when corrupt');
    expect(localStorage.getItem(MAIN_KEY) === '{not-valid-json', 'corrupt save preserved intact');
    await clickBackAndWait(dlgCorrupt);

    // 9. Storage write failure handling (no false success)
    localStorage.setItem(MAIN_KEY, JSON.stringify(saved));
    godBtn.click();
    const dlgFail = Array.from(document.querySelectorAll('dialog.shopScreen.godMode')).at(-1);
    const origSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function() { throw new Error('QuotaExceededError'); };
    dlgFail.querySelector('.godModeRow[data-currency="coins"] .godModeStepBtn.plus').click();
    dlgFail.querySelector('.godModeSaveBtn').click();
    Storage.prototype.setItem = origSetItem;
    expect(dlgFail.querySelector('.godModeStatus').dataset.kind === 'error', 'storage failure shows error not success');
    const afterFail = JSON.parse(localStorage.getItem(MAIN_KEY));
    expect(afterFail.coins === 12, 'storage failure leaves original save intact');
    await clickBackAndWait(dlgFail);

    // Restore valid saved state for the HUD reload check below
    localStorage.setItem(MAIN_KEY, JSON.stringify(saved));

    done(true, `4 rows ordered & laid out, zero-floor ok, Back discards, Save patches latest real save, Advanced Fish Shop isolated, missing/corrupt/quota errors ok | errs=${errs.length}`);
  } catch (e) {
    done(false, e.message + (e.stack ? ' @ ' + e.stack.split('\n')[1] : ''));
  }
});
