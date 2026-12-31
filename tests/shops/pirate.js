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

  try {
    localStorage.removeItem(key);
    speak = () => {};
    hush = () => {};

    state = { ...fresh('normal'), coins: 260, compasses: 1, crew: { fish: 2, food: 3 } };
    SaveManager.write(state);
    CurrencyManager.refreshHUD();
    PirateShopEngine.refreshHero(state);

    // 1. Wallet pirate hat button opens the standard direction gate.
    const btn = document.getElementById('pirateShopBtn');
    expect(btn, 'pirateShopBtn exists in #wallet');
    btn.click();
    const gateDlg = document.querySelector('dialog.fishShopGate[open]');
    expect(gateDlg && gateDlg.dataset.shopId === 'pirate', 'pirate direction gate opened');
    const expDelta = Number(gateDlg.dataset.expectedDelta);
    gateDlg.querySelector(`button[data-delta="${expDelta}"]`).click();

    // Wait briefly for gate close -> pirateShopScreen open.
    await new Promise(r => setTimeout(r, 80));
    const shopDlg = document.querySelector('dialog.pirateShopScreen[open]');
    expect(shopDlg, 'pirateShopScreen opened after correct direction');
    expect(shopDlg.querySelector('svg.pirateMirrorSvg'), 'mirror visible');
    expect(shopDlg.querySelector('.psCoinValue').textContent === '260', 'gold badge shows 260');

    // 2. Preview mix-and-match does NOT deduct gold or change saved state.
    const capHatCard = shopDlg.querySelector('.psCard[data-slot="hat"][data-item-id="captain"]');
    const legOutCard = shopDlg.querySelector('.psCard[data-slot="outfit"][data-item-id="legend"]');
    capHatCard.click();
    legOutCard.click();
    const mirror = shopDlg.querySelector('svg.pirateMirrorSvg');
    expect(mirror.getAttribute('data-hat') === 'captain', 'mirror previews captain hat');
    expect(mirror.getAttribute('data-outfit') === 'legend', 'mirror previews legend outfit');
    expect(state.coins === 260, 'preview does not spend gold');
    expect(PirateShopEngine.getEquipped().outfit === 'deckhand', 'preview does not equip outfit');
    expect(PirateShopEngine.getEquipped().hat === 'none', 'preview does not equip hat');

    // 3. Insufficient gold outfit button disabled with shortfall message.
    const legBuyBtn = shopDlg.querySelector('.psActionBtn[data-action-slot="outfit"]');
    expect(legBuyBtn && legBuyBtn.disabled, 'legend outfit buy disabled when short of coins');
    expect(shopDlg.textContent.includes('ทองขาดอีก 140 เหรียญ'), 'shortfall shown for legend outfit');

    // 4. Confirm dialog cancel does NOT buy.
    const hatBuyBtn = shopDlg.querySelector('.psActionBtn[data-action-slot="hat"]');
    expect(hatBuyBtn && !hatBuyBtn.disabled, 'captain hat buy enabled (100 <= 260)');
    hatBuyBtn.click();
    let confirmDlg = document.querySelector('dialog.pirateConfirmDialog[open]');
    expect(confirmDlg && confirmDlg.textContent.includes('หมวกกัปตัน') && confirmDlg.textContent.includes('100'), 'confirm dialog shows item and price');
    confirmDlg.querySelector('.psConfirmNo').click();
    expect(state.coins === 260, 'cancel does not deduct coins');
    expect(!PirateShopEngine.isOwned('hat', 'captain'), 'cancel does not grant hat');

    // 5. Confirm dialog yes purchases ONLY the hat, equips it immediately, keeps legend outfit preview-only.
    shopDlg.querySelector('.psActionBtn[data-action-slot="hat"]').click();
    confirmDlg = document.querySelector('dialog.pirateConfirmDialog[open]');
    confirmDlg.querySelector('.psConfirmYes').click();
    expect(state.coins === 160, 'coins deducted to 160');
    expect(PirateShopEngine.isOwned('hat', 'captain'), 'captain hat now owned');
    expect(!PirateShopEngine.isOwned('outfit', 'legend'), 'previewed legend outfit not bought');
    expect(PirateShopEngine.getEquipped().hat === 'captain', 'captain hat equipped');
    expect(PirateShopEngine.getEquipped().outfit === 'deckhand', 'outfit stays deckhand');
    expect(document.getElementById('coinCount').textContent === '160', 'wallet HUD updated');
    const saved = JSON.parse(localStorage.getItem(key));
    expect(saved.coins === 160 && saved.wardrobe.equipped.hat === 'captain', 'save persisted');

    // 6. Free remove hat & free re-equip owned hat.
    shopDlg.querySelector('.psCard[data-slot="hat"][data-item-id="none"]').click();
    shopDlg.querySelector('.psActionBtn[data-action-slot="hat"]').click();
    expect(PirateShopEngine.getEquipped().hat === 'none', 'hat removed');
    expect(state.coins === 160, 'removing hat is free');
    capHatCard.click();
    shopDlg.querySelector('.psActionBtn[data-action-slot="hat"]').click();
    expect(PirateShopEngine.getEquipped().hat === 'captain', 'owned hat re-equipped');
    expect(state.coins === 160, 're-equipping owned hat is free');

    for(const [slot,id] of [['weapon','wooden'],['boots','captain']]){
      shopDlg.querySelector('.psCard[data-slot="'+slot+'"][data-item-id="'+id+'"]').click();
      expect(mirror.dataset[slot]===id,'preview '+slot);
      const balance=state.coins;
      shopDlg.querySelector('.psActionBtn[data-action-slot="'+slot+'"]').click();
      const confirm=document.querySelector('dialog.pirateConfirmDialog[open]');
      expect(confirm && state.coins===balance,'confirm before spending');
      confirm.querySelector('.psConfirmYes').click();
      expect(JSON.parse(localStorage.getItem(key)).wardrobe.equipped[slot]===id,'persist '+slot);
    }
    expect(state.coins===10 && PirateShopEngine.getEquipped().outfit==='deckhand','only confirmed items');
    // 7. On narrow screens, scrolling the catalog to the bottom keeps the mirror visible inside the dialog.
    if (window.innerWidth < 760) {
      const catalog = shopDlg.querySelector('.psCatalogPane');
      catalog.scrollTop = catalog.scrollHeight;
      const dlgRect = shopDlg.getBoundingClientRect();
      const mirRect = shopDlg.querySelector('.psMirrorPane').getBoundingClientRect();
      expect(mirRect.top >= dlgRect.top - 1 && mirRect.bottom <= dlgRect.bottom + 1, 'mobile mirror stays visible when catalog scrolled to bottom');
    }

    shopDlg.close();
    done(true, 'gate, preview, cancel, buy, single-slot equip, remove/re-equip free, save and mirror visibility OK');
  } catch (err) {
    done(false, err.message || String(err));
  }
});
