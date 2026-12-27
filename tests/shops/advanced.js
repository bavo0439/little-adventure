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
    state = { coins: 15, compasses: 2, crew: { fish: 10, food: 5 } };
    const waitMs = ms => new Promise(r => setTimeout(r, ms));
    const findBtn = (root, text) => [...root.querySelectorAll('button')].find(b => b.textContent === text);
    const shopsBtn = findBtn(gate, 'Shops');
    if (!shopsBtn) throw Error('Missing Shops button; found: ' + [...gate.querySelectorAll('button')].map(b => b.textContent).join(','));
    shopsBtn.click();
    const btns = [...gate.querySelectorAll('.levelList button')].map(b => b.textContent);
    for (const req of ['Fish Shop', 'Food Shop', 'Compass Shop', 'God Mode']) {
      if (!btns.includes(req)) throw Error('Missing shop button: ' + req);
    }
    // Check Food Shop dummy mode
    findBtn(gate, 'Food Shop').click();
    const s = document.querySelector('dialog.shopScreen.foodShop');
    if (!s || !s.open) throw Error('Food Shop did not open in Advanced');
    if (s.dataset.shopMode !== 'dummy') throw Error('Food Shop must be dummy mode');
    if (s.querySelector('.fishShopInventory')) throw Error('Dummy Food Shop must not show real inventory');
    s.querySelector('[data-shop-control="food-5"] .shopStepBtn.plus').click();
    s.querySelector('[data-shop-control="coin-1"] .shopStepBtn.plus').click();
    s.querySelector('.fishShopDeal').click();
    if (state.coins !== 15 || state.crew.food !== 5) throw Error('Advanced Food Shop mutated state!');
    if (!s.dataset.dealResult) throw Error('Dummy Deal did not evaluate');
    s.querySelector('.menuBack').click();
    await waitMs(0);

    // Check Fish Shop dummy mode still isolated
    findBtn(gate, 'Fish Shop').click();
    const fs = document.querySelector('dialog.shopScreen.fishShop');
    if (!fs || fs.dataset.shopMode !== 'dummy' || fs.querySelector('.fishShopInventory')) throw Error('Fish Shop Advanced broken');
    fs.querySelector('[data-shop-control="coin-1"] .shopStepBtn.plus').click();
    fs.querySelector('[data-shop-control="fish-5"] .shopStepBtn.plus').click();
    fs.querySelector('.fishShopDeal').click();
    const lost=fs.querySelector('.shopPenalty[data-currency="fish"]');
    if(lost?.textContent!=='−'+(5-Number(fs.dataset.conversionRate)))throw Error('Incorrect excess fish');
    if (state.coins !== 15 || state.crew.fish !== 10) throw Error('Advanced Fish Shop mutated state!');
    fs.querySelector('.menuBack').click();
    await waitMs(0);

    // Map direction gates must be blocked in Advanced mode
    CurrencyTrading.openFromMap('Food Shop');
    CurrencyTrading.openFromMap('Fish Shop');
    if (document.querySelector('dialog.fishShopGate')) throw Error('Gate opened in Advanced mode');

    done(true, 'Advanced Food Shop, Fish Shop, Compass Shop, God Mode intact & isolated');
  } catch (e) {
    done(false, e.message);
  }
});
