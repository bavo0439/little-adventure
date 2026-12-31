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
  const findBtn = (root, text) => [...root.querySelectorAll('button')].find(b => b.textContent === text);

  try {
    const rewardKey = 'little-adventure.advanced.rewards.v1';
    speak = () => {};
    hush = () => {};

    // Seed isolated main save and Advanced rewards wallet.
    const mainSnapshot = { ...fresh('normal'), coins: 15, compasses: 2, crew: { fish: 10, food: 5 }, wardrobe: { owned: { outfit: ['deckhand'], hat: ['none'] }, equipped: { outfit: 'deckhand', hat: 'none' } } };
    const mainRaw = JSON.stringify(mainSnapshot);
    localStorage.setItem(mainSaveKey, mainRaw);
    state = structuredClone(mainSnapshot);
    CurrencyManager.refreshHUD();
    PirateShopEngine.refreshHero(state);
    const heroBefore = document.querySelector('#kid .walkingKid')?.outerHTML || '';

    const seededWallet = { gold: 500, items: { 'robot-kit-box': 2 } };
    localStorage.setItem(rewardKey, JSON.stringify(seededWallet));

    // 1. Open Advanced > Shops and confirm Pirate Shop button exists.
    const shopsBtn = findBtn(gate, 'Shops');
    expect(shopsBtn, 'Missing Shops button');
    shopsBtn.click();
    const pirateBtn = findBtn(gate, 'Pirate Shop');
    expect(pirateBtn, 'Missing Pirate Shop button in Advanced > Shops');

    // 2. Clicking Pirate Shop skips direction gate and opens immediately in advanced mode.
    pirateBtn.click();
    expect(!document.querySelector('dialog.fishShopGate[open]'), 'Direction gate must NOT open in Advanced');
    let shopDlg = document.querySelector('dialog.pirateShopScreen[open]');
    expect(shopDlg, 'pirateShopScreen did not open immediately');
    expect(shopDlg.dataset.mode === 'advanced', 'mode must be advanced');
    expect(shopDlg.textContent.includes('ทองทดสอบ'), 'must clearly indicate test gold');
    expect(shopDlg.querySelector('.psCoinValue').textContent === '500', 'shows seeded test gold 500');

    // 3. Preview mix-and-match does NOT spend test gold or touch main save/state/HUD/hero.
    shopDlg.querySelector('.psCard[data-slot="hat"][data-item-id="captain"]').click();
    shopDlg.querySelector('.psCard[data-slot="outfit"][data-item-id="legend"]').click();
    const mirror = shopDlg.querySelector('svg.pirateMirrorSvg');
    expect(mirror.getAttribute('data-hat') === 'captain', 'mirror previews captain hat');
    expect(mirror.getAttribute('data-outfit') === 'legend', 'mirror previews legend outfit');
    expect(JSON.parse(localStorage.getItem(rewardKey)).gold === 500, 'preview does not spend test gold');
    expect(state.coins === 15, 'preview does not mutate main state');

    // 4. Cancel purchase confirmation keeps test gold and ownership unchanged.
    shopDlg.querySelector('.psActionBtn[data-action-slot="hat"]').click();
    let confirmDlg = document.querySelector('dialog.pirateConfirmDialog[open]');
    expect(confirmDlg && confirmDlg.textContent.includes('ทองทดสอบ'), 'confirm dialog labels test gold');
    confirmDlg.querySelector('.psConfirmNo').click();
    expect(JSON.parse(localStorage.getItem(rewardKey)).gold === 500, 'cancel does not deduct test gold');

    // 5. Confirm purchase of captain hat (100 gold) updates test wallet only & preserves items.
    shopDlg.querySelector('.psActionBtn[data-action-slot="hat"]').click();
    confirmDlg = document.querySelector('dialog.pirateConfirmDialog[open]');
    confirmDlg.querySelector('.psConfirmYes').click();
    const afterBuy = JSON.parse(localStorage.getItem(rewardKey));
    expect(afterBuy.gold === 400, 'test gold deducted to 400');
    expect(afterBuy.items && afterBuy.items['robot-kit-box'] === 2, 'existing reward items preserved');
    expect(afterBuy.wardrobe.owned.hat.includes('captain'), 'captain hat saved in test wardrobe');
    expect(afterBuy.wardrobe.equipped.hat === 'captain', 'captain hat equipped in test wardrobe');
    expect(!afterBuy.wardrobe.owned.outfit.includes('legend'), 'previewed legend outfit not bought');
    expect(shopDlg.querySelector('.psCoinValue').textContent === '400', 'coin badge updated to 400');

    // Main game state, HUD, hero, and save must be completely untouched.
    expect(state.coins === 15, 'main state coins unchanged');
    expect(state.wardrobe.equipped.hat === 'none', 'main state hat unchanged');
    expect(document.getElementById('coinCount').textContent === '15', 'main HUD coinCount unchanged');
    expect((document.querySelector('#kid .walkingKid')?.outerHTML || '') === heroBefore, 'main walking hero unchanged');
    expect(localStorage.getItem(mainSaveKey) === mainRaw, 'mainSaveKey completely untouched');

    // 6. Free remove hat & free re-equip owned hat keep test gold at 400.
    shopDlg.querySelector('.psCard[data-slot="hat"][data-item-id="none"]').click();
    shopDlg.querySelector('.psActionBtn[data-action-slot="hat"]').click();
    expect(JSON.parse(localStorage.getItem(rewardKey)).wardrobe.equipped.hat === 'none', 'hat removed');
    shopDlg.querySelector('.psCard[data-slot="hat"][data-item-id="captain"]').click();
    shopDlg.querySelector('.psActionBtn[data-action-slot="hat"]').click();
    expect(JSON.parse(localStorage.getItem(rewardKey)).wardrobe.equipped.hat === 'captain', 'hat re-equipped');
    expect(JSON.parse(localStorage.getItem(rewardKey)).gold === 400, 'remove/re-equip free');

    // 7. Close and reopen: gold, owned/equipped items, and reward items persist.
    shopDlg.close();
    await new Promise(r => setTimeout(r, 0));
    findBtn(gate, 'Pirate Shop').click();
    shopDlg = document.querySelector('dialog.pirateShopScreen[open]');
    expect(shopDlg, 'reopened pirateShopScreen');
    expect(shopDlg.querySelector('.psCoinValue').textContent === '400', 'gold persists on reopen');
    const reopenedCap = shopDlg.querySelector('.psCard[data-slot="hat"][data-item-id="captain"]');
    expect(reopenedCap.dataset.owned === 'true' && reopenedCap.dataset.equipped === 'true', 'owned/equipped persists on reopen');

    // 8. Write failure protection: failed setItem must not deduct test gold or grant item.
    const origSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function () { throw Error('quota'); };
    try {
      shopDlg.querySelector('.psCard[data-slot="hat"][data-item-id="mate"]').click();
      shopDlg.querySelector('.psActionBtn[data-action-slot="hat"]').click();
      confirmDlg = document.querySelector('dialog.pirateConfirmDialog[open]');
      confirmDlg.querySelector('.psConfirmYes').click();
    } finally {
      Storage.prototype.setItem = origSetItem;
    }
    const afterFail = JSON.parse(localStorage.getItem(rewardKey));
    expect(afterFail.gold === 400, 'failed write did not deduct test gold');
    expect(!afterFail.wardrobe.owned.hat.includes('mate'), 'failed write did not grant mate hat');
    expect(shopDlg.querySelector('.psStatus.error')?.textContent.includes('ไม่ได้หักทอง'), 'shows save failure status');

    const untouched=JSON.stringify(state);
    for(const slot of ['weapon','boots']){
      shopDlg.querySelector('.psCard[data-slot="'+slot+'"][data-item-id="legend"]').click();
      shopDlg.querySelector('.psActionBtn[data-action-slot="'+slot+'"]').click();
      document.querySelector('dialog.pirateConfirmDialog[open] .psConfirmYes').click();
    }
    const testWallet=JSON.parse(localStorage.getItem(rewardKey));
    expect(testWallet.gold===0,'exact balance for two legendary items');
    expect(testWallet.wardrobe.equipped.weapon==='legend' && testWallet.wardrobe.equipped.boots==='legend','both items equipped');
    expect(JSON.stringify(state)===untouched,'test gear cannot mutate game');
    // 9. On narrow screens, scrolling the catalog to the bottom keeps the mirror visible.
    if (window.innerWidth < 760) {
      const catalog = shopDlg.querySelector('.psCatalogPane');
      catalog.scrollTop = catalog.scrollHeight;
      const dlgRect = shopDlg.getBoundingClientRect();
      const mirRect = shopDlg.querySelector('.psMirrorPane').getBoundingClientRect();
      expect(mirRect.top >= dlgRect.top - 1 && mirRect.bottom <= dlgRect.bottom + 1, 'mobile mirror stays visible');
    }

    shopDlg.close();

    // 10. Map direction gate for Pirate Shop remains blocked in Advanced mode.
    CurrencyTrading.openFromMap('Pirate Shop');
    expect(!document.querySelector('dialog.fishShopGate'), 'map direction gate stays blocked in Advanced');

    done(true, 'Advanced Pirate Shop skips gate, uses test wallet, preserves items, isolates main save, handles write failure & reopen');
  } catch (err) {
    done(false, err.message || String(err));
  }
});
