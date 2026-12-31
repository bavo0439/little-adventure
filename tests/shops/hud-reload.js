window.addEventListener('load', () => {
  try {
    const MAIN_KEY = 'pirate-paper-v3';
    if (Advanced.active) {
      const baseSave = fresh('normal');
      baseSave.coins = 7;
      baseSave.compasses = 2;
      baseSave.crew = { fish: 15, food: 3, extraTag: 'keep-me' };
      baseSave.life = 4;
      baseSave.customSetting = 'updated-later';
      localStorage.setItem(MAIN_KEY, JSON.stringify(baseSave));
      Array.from(gate.querySelectorAll('button')).find(b => b.textContent.trim() === 'Shops').click();
      Array.from(gate.querySelectorAll('button')).find(b => b.textContent.trim() === 'God Mode').click();
      const d = document.querySelector('dialog.shopScreen.godMode');
      const click = (k, kind, n) => {
        const b = d.querySelector(`.godModeRow[data-currency="${k}"] .godModeStepBtn.${kind}`);
        for (let i = 0; i < n; i++) b.click();
      };
      click('coins', 'plus', 5);
      click('compasses', 'plus', 4);
      click('fish', 'minus', 6);
      click('food', 'plus', 2);
      d.querySelector('.godModeGear select[name="weapon"]').value='cutlass';
      d.querySelector('.godModeSaveBtn').click();
      location.replace(location.pathname);
      return;
    }
    const expect = (v, msg) => { if (!v) throw Error(msg); };
    const coin = document.getElementById('coinCount').textContent;
    const comp = document.getElementById('compassCount').textContent;
    const fish = document.getElementById('fishCount').textContent;
    const food = document.getElementById('foodCount').textContent;
    expect(coin === '12', 'HUD coin expected 12 got ' + coin);
    expect(comp === '6', 'HUD compass expected 6 got ' + comp);
    expect(fish === '9', 'HUD fish expected 9 got ' + fish);
    expect(food === '5.0' && state.crew.food===5, 'HUD food expected 5.0 got ' + food);
    expect(PirateShopEngine.getEquipped(state).weapon==='cutlass','God Mode weapon persisted');
    expect(state.life === 4 && state.customSetting === 'updated-later' && state.crew.extraTag === 'keep-me', 'unrelated progress intact after reload');
    const el = document.createElement('div');
    el.id = 'testResult';
    el.textContent = `PASS: Main game HUD reload coins=${coin}, compasses=${comp}, fish=${fish}, food=${food}, unrelated intact`;
    document.body.append(el);
  } catch (e) {
    const el = document.createElement('div');
    el.id = 'testResult';
    el.textContent = 'FAIL: ' + e.message;
    document.body.append(el);
  }
});
