// Merchant Raid — Phase 5A interactive UI renderer (reuses DOM & SVG defs, no real save/reward).
(function () {
  'use strict';

  const configApi = typeof MerchantRaidConfig !== 'undefined' ? MerchantRaidConfig : window.MerchantRaidConfig;
  const itemsApi = typeof MerchantRaidItems !== 'undefined' ? MerchantRaidItems : window.MerchantRaidItems;
  const cargoApi = typeof MerchantRaidCargo !== 'undefined' ? MerchantRaidCargo : window.MerchantRaidCargo;
  const currencyIcons = typeof CurrencyIcons !== 'undefined' ? CurrencyIcons : window.CurrencyIcons;
  const quizIcons = typeof QuizIcons !== 'undefined' ? QuizIcons : window.QuizIcons;
  const controllerApi = typeof MerchantRaidController !== 'undefined' ? MerchantRaidController : window.MerchantRaidController;
  const interactionApi = typeof MerchantRaidInteraction !== 'undefined' ? MerchantRaidInteraction : window.MerchantRaidInteraction;
  const animationApi = typeof MerchantRaidAnimation !== 'undefined' ? MerchantRaidAnimation : window.MerchantRaidAnimation;

  const INTRO_SPEECH = 'ให้ขนสินค้าที่มีมูลค่ารวมสูงที่สุด แต่ต้องดูน้ำหนักด้วยนะ';

  const TIER_TITLES_TH = Object.freeze({
    Perfect: 'ยอดเยี่ยมที่สุด!',
    Great: 'เก่งมาก!',
    Good: 'ทำได้ดี!',
    'Keep Going': 'ลองจัดอีกทีนะ'
  });

  function starSvg(filled) {
    const inner =
      quizIcons && typeof quizIcons.shape === 'function' && quizIcons.shape('⭐')
        ? quizIcons.shape('⭐')
        : '<path fill="#ffd34c" d="M50 6L64 34L95 39L72 61L78 92L50 77L22 92L28 61L5 39L36 34Z"/>';
    const cls = filled ? 'mrStar isFilled' : 'mrStar isEmpty';
    return '<svg class="' + cls + '" viewBox="0 0 100 100" stroke="#7a4212" stroke-width="4" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }

  function buildCargoChipList(items, ids) {
    const byId = new Map(items.map(x => [x.id, x]));
    const list = document.createElement('div');
    list.className = 'mrResultChips';
    for (const id of ids) {
      const item = byId.get(id);
      if (!item) continue;
      const chip = document.createElement('div');
      chip.className = 'mrResultChip';
      chip.dataset.itemId = item.id;
      const icon = createIconUse(item.art, 'mrResultChipIcon');
      const meta = document.createElement('span');
      meta.className = 'mrResultChipMeta';
      meta.textContent = item.weight + ' กก. · ' + item.value;
      const miniCoin = document.createElement('span');
      miniCoin.className = 'mrCoinIcon';
      miniCoin.innerHTML = coinSvg();
      meta.append(miniCoin);
      chip.append(icon, meta);
      list.append(chip);
    }
    return list;
  }

  function coinSvg() {
    if (currencyIcons && typeof currencyIcons.coinIconSvg === 'function') {
      return currencyIcons.coinIconSvg('เหรียญ');
    }
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffcf48" stroke="#8f4815" stroke-width="2.2"/></svg>';
  }

  // Both buttons already announce the item, weight and value via aria-label.
  function cargoBadges(item) {
    const badges = document.createElement('span');
    badges.className = 'mrBadges';
    badges.setAttribute('aria-hidden', 'true');
    badges.innerHTML = '<svg viewBox="0 0 104 48" fill="#492718" text-anchor="middle">' +
      '<g fill="#fff8de" stroke="#58321b" stroke-width="2.6" stroke-linejoin="round">' +
      '<path d="M21 8h6v9h-6zM6 38h36v6H6z" fill="#e4ad64"/>' +
      '<path d="M4 3h40v2q0 6-7 6H11Q4 11 4 5ZM9 17Q10 15 13 15H35Q38 15 39 17L45 37Q46 40 42 40H6Q2 40 3 37Z"/></g>' +
      '<svg x="51" y="-3" width="54" height="54">' + coinSvg() + '</svg>' +
      '<text x="24" y="35">' + Number(item.weight) + '</text>' +
      '<text x="78" y="30">' + Number(item.value) + '</text></svg>';
    return badges;
  }

  function waveLayer(position) {
    const layer = document.createElement('div');
    layer.className = 'mrWaveLayer ' + position;
    return layer;
  }

  function getItemName(item) {
    if (item && item.name) return item.name;
    const found = itemsApi && Array.isArray(itemsApi.DEFAULT_ITEMS)
      ? itemsApi.DEFAULT_ITEMS.find(x => x.art === item.art)
      : null;
    return found ? found.name : item.art;
  }

  function createIconUse(art, cls) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', cls);
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = cargoApi.useMarkup(art);
    return svg;
  }

  function readRaidSession() {
    try {
      const s = typeof window !== 'undefined' && window.frameElement && window.frameElement.raidSession;
      if (s && s.challenge && typeof s.visitId === 'string') return s;
    } catch {}
    return null;
  }

  function closeToParent() {
    const back = typeof document !== 'undefined' ? document.getElementById('backToMiniGames') : null;
    if (back && typeof back.onclick === 'function') {
      back.onclick();
    }
  }

  function mount(main, search, explicitSession) {
    if (!main || !cargoApi || !controllerApi) return null;

    const session = explicitSession !== undefined ? explicitSession : readRaidSession();
    const launch = controllerApi.resolveLaunchOptions(search != null ? search : location.search);
    const controller = controllerApi.createController({
      mode: session ? 'map' : launch.mode,
      difficulty: session ? session.difficulty : launch.difficulty,
      session,
      config: configApi.DEFAULT_CONFIG,
      catalog: itemsApi.DEFAULT_ITEMS
    });
    const initSnap = controller.getSnapshot();
    const { state: initState, config } = initSnap;
    const showName = !!(config.display && config.display.showItemName);
    const showTotal = !(config.display && config.display.showTotalValue === false);
    const showBar = !(config.display && config.display.showWeightBar === false);

    // Inject shared cargo <defs> once in SVG namespace (reuse existing host if already present).
    let defsHost = document.querySelector('.mrDefs');
    if (!defsHost) {
      defsHost = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      defsHost.setAttribute('class', 'mrDefs');
      defsHost.setAttribute('width', '0');
      defsHost.setAttribute('height', '0');
      defsHost.setAttribute('aria-hidden', 'true');
      defsHost.innerHTML = cargoApi.defsMarkup();
      document.body.prepend(defsHost);
    }

    // Deck stage
    const deckStage = document.createElement('section');
    deckStage.className = 'mrDeckStage';
    deckStage.setAttribute('aria-label', 'ดาดฟ้าเรือสินค้า');

    const deckFrame = document.createElement('div');
    deckFrame.className = 'mrDeckFrame';

    const deckImg = document.createElement('img');
    deckImg.className = 'mrDeckArt';
    deckImg.src = 'merchant-raid/art/deck.svg';
    deckImg.alt = '';
    deckImg.setAttribute('aria-hidden', 'true');

    const grid = document.createElement('div');
    grid.className = 'mrCargoGrid';

    const deckButtons = new Map();
    const boatNodes = new Map();

    for (const item of initState.items) {
      const label = getItemName(item) + ' ' + item.weight + ' กก. ' + item.value + ' เหรียญ';

      // Deck interactive button (reused in place, dimmed when loaded on boat)
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'mrItemCard';
      card.dataset.itemId = item.id;
      card.dataset.art = item.art;
      card.setAttribute('aria-label', 'เลือก ' + label);
      card.setAttribute('aria-pressed', 'false');

      const iconSvg = createIconUse(item.art, 'mrItemIcon');
      card.append(iconSvg, cargoBadges(item));
      if (showName) {
        const nameEl = document.createElement('span');
        nameEl.className = 'mrItemName';
        nameEl.textContent = getItemName(item);
        card.append(nameEl);
      }
      deckButtons.set(item.id, card);
      grid.append(card);

      // Boat node template created once and toggled via hidden attribute inside boat cargo tray
      const bItem = document.createElement('button');
      bItem.type = 'button';
      bItem.className = 'mrBoatItem';
      bItem.dataset.itemId = item.id;
      bItem.dataset.art = item.art;
      bItem.setAttribute('aria-label', 'คืน ' + label);
      bItem.hidden = true;
      const bIcon = createIconUse(item.art, 'mrBoatItemIcon');
      bItem.append(bIcon, cargoBadges(item));
      boatNodes.set(item.id, bItem);
    }

    deckFrame.append(deckImg, grid);
    deckStage.append(waveLayer('back'), deckFrame, waveLayer('front'));

    // Weight bar + live feedback line
    const weightWrap = document.createElement('section');
    weightWrap.className = 'mrWeightWrap';
    weightWrap.setAttribute('aria-label', 'ความจุเรือกรรเชียง');

    const weightRow = document.createElement('div');
    weightRow.className = 'mrWeightRow';
    const weightLabel = document.createElement('span');
    const weightValueStrong = document.createElement('strong');
    weightLabel.append('น้ำหนักบรรทุก: ', weightValueStrong);
    weightRow.append(weightLabel);

    const feedbackEl = document.createElement('div');
    feedbackEl.className = 'mrFeedback';
    feedbackEl.setAttribute('role', 'status');
    feedbackEl.setAttribute('aria-live', 'polite');

    const weightTrack = document.createElement('div');
    weightTrack.className = 'mrWeightTrack';
    weightTrack.setAttribute('role', 'progressbar');
    weightTrack.setAttribute('aria-valuemin', '0');
    weightTrack.setAttribute('aria-valuemax', String(initState.capacity));
    weightTrack.setAttribute('aria-valuenow', '0');
    weightTrack.hidden = !showBar;
    const weightFill = document.createElement('div');
    weightFill.className = 'mrWeightFill';
    weightTrack.append(weightFill);

    weightWrap.append(weightRow, weightTrack, feedbackEl);

    // Dinghy & waves stage with interactive cargo tray between rear/front gunwales
    const boatStage = document.createElement('section');
    boatStage.className = 'mrBoatStage';
    boatStage.setAttribute('aria-label', 'เรือกรรเชียงโจรสลัด');

    const merchantSide = document.createElement('div');
    merchantSide.className = 'mrMerchantSide';

    // Separate transform wrappers: sail-out glide -> sink vertical -> wave bobbing
    const boatSail = document.createElement('div');
    boatSail.className = 'mrBoatSail';

    const boatSink = document.createElement('div');
    boatSink.className = 'mrBoatSink';

    const boatFrame = document.createElement('div');
    boatFrame.className = 'mrBoatFrame';
    const boatImg = document.createElement('img');
    boatImg.className = 'mrBoatArt';
    boatImg.src = 'merchant-raid/art/variants/dinghy-b.svg';
    boatImg.alt = 'เรือกรรเชียงโจรสลัด';

    const boatCargo = document.createElement('div');
    boatCargo.className = 'mrBoatCargo';
    boatCargo.setAttribute('aria-label', 'สินค้าบนเรือ');
    const wash = document.createElement('div');
    wash.className = 'mrDinghyWash';
    boatFrame.append(boatImg, wash, boatCargo);
    boatSink.append(boatFrame);
    boatSail.append(boatSink);

    const ladder = document.createElement('div');
    ladder.className = 'mrRopeLadder';
    boatStage.append(merchantSide, waveLayer('back'), boatSail, ladder, waveLayer('front'));

    // Footer bar
    const footer = document.createElement('footer');
    footer.className = 'mrFooter';

    const totalPill = document.createElement('div');
    totalPill.className = 'mrTotalPill';
    totalPill.hidden = !showTotal;
    const totalCoinWrap = document.createElement('span');
    totalCoinWrap.className = 'mrCoinIcon';
    totalCoinWrap.innerHTML = coinSvg();
    const totalText = document.createElement('span');
    totalPill.append(totalCoinWrap, totalText);

    const actions = document.createElement('div');
    actions.className = 'mrActions';

    // The map's buttons.js also mounts map controls, so use its line paths locally.
    function actionLabel(btn, path, text) {
      btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>';
      btn.append(text);
    }
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'mrBtn mrBtnReset';
    actionLabel(resetBtn, 'M4 10A9 9 0 1 1 5 18M4 4V10H10', 'คืนทั้งหมด');
    resetBtn.onclick = () => controller.reset();

    const sailBtn = document.createElement('button');
    sailBtn.type = 'button';
    sailBtn.className = 'mrBtn mrBtnSail';
    actionLabel(sailBtn, 'M12 2V16H3L12 2ZM15 6L21 16H15ZM2 19L5 22H19Z', 'ออกเรือ');
    sailBtn.onclick = () => controller.openConfirm();

    actions.append(resetBtn, sailBtn);
    footer.append(totalPill, actions);

    // Standard modal <dialog> for confirmation and Phase 7 rich results (no real coin payout/save)
    const dialog = document.createElement('dialog');
    dialog.className = 'mrDialog';
    const dlgTitle = document.createElement('h2');
    const dlgTier = document.createElement('div');
    dlgTier.className = 'mrResultTier';
    dlgTier.hidden = true;
    const dlgStars = document.createElement('div');
    dlgStars.className = 'mrResultStars';
    dlgStars.hidden = true;
    const dlgBody = document.createElement('p');
    const dlgDetails = document.createElement('div');
    dlgDetails.className = 'mrResultDetails';
    dlgDetails.hidden = true;
    const dlgNote = document.createElement('p');
    dlgNote.className = 'mrDialogNote';
    const dlgActions = document.createElement('div');
    dlgActions.className = 'mrDialogActions';
    const dlgCancel = document.createElement('button');
    dlgCancel.type = 'button';
    dlgCancel.className = 'mrBtn mrBtnReset';
    const dlgConfirm = document.createElement('button');
    dlgConfirm.type = 'button';
    dlgConfirm.className = 'mrBtn mrBtnSail';
    dlgActions.append(dlgCancel, dlgConfirm);
    dialog.append(dlgTitle, dlgTier, dlgStars, dlgBody, dlgDetails, dlgNote, dlgActions);

    let stopCountUp = null;
    function clearCountUp() {
      if (stopCountUp) {
        stopCountUp();
        stopCountUp = null;
      }
    }

    dialog.addEventListener('cancel', e => {
      e.preventDefault();
      const snap = controller.getSnapshot();
      if (snap.state.phase === 'confirming') controller.cancelConfirm();
      else if (snap.state.phase === 'result') {
        clearCountUp();
        if (snap.completed) {
          closeToParent();
          return;
        }
        animator?.resetBoatPosition();
        controller.closeResult();
      }
    });

    dlgCancel.onclick = () => controller.cancelConfirm();
    dlgConfirm.onclick = () => {
      const snap = controller.getSnapshot();
      const ph = snap.state.phase;
      if (ph === 'confirming') {
        dlgConfirm.disabled = true;
        const startRes = controller.startSail();
        if (startRes && startRes.ok) {
          if (animator) {
            animator.playSailOut(() => {
              if (controller.getState().phase === 'sailing') controller.finishSail();
            });
          } else {
            controller.finishSail();
          }
        }
      } else if (ph === 'result') {
        clearCountUp();
        if (snap.completed) {
          closeToParent();
          return;
        }
        animator?.resetBoatPosition();
        controller.closeResult();
      }
    };

    main.replaceChildren(deckStage, weightWrap, boatStage, footer, dialog);

    // Measure the untransformed card only on resize, never during bobbing or dragging.
    const cardSize = typeof ResizeObserver === 'function' && new ResizeObserver(([entry]) => {
      const size = entry.borderBoxSize[0];
      boatCargo.style.setProperty('--card-width', size.inlineSize + 'px');
      boatCargo.style.setProperty('--card-height', size.blockSize + 'px');
    });
    if (cardSize && grid.firstElementChild) cardSize.observe(grid.firstElementChild);

    const animator = animationApi
      ? animationApi.createAnimator({
          config: config.animation,
          cargoApi,
          win: typeof window !== 'undefined' ? window : null,
          doc: typeof document !== 'undefined' ? document : null,
          elements: {
            gameEl: main,
            deckEl: grid,
            weightWrapEl: weightWrap,
            boatSinkEl: boatSink,
            ladderEl: ladder,
            boatSailEl: boatSail
          }
        })
      : null;

    if (animator && !animator.isMotionEnabled()) {
      document.documentElement?.classList?.add('mrMotionOff');
      main.classList?.add('mrMotionOff');
    } else {
      document.documentElement?.classList?.remove('mrMotionOff');
      main.classList?.remove('mrMotionOff');
    }

    let introSpoken = false;
    function stopSpeech() {
      if (typeof hush === 'function') hush();
    }
    function speakIntroOnce() {
      if (introSpoken) return;
      introSpoken = true;
      if (typeof speak === 'function') speak(INTRO_SPEECH);
    }

    function onPageHide() {
      stopSpeech();
      animator?.cancelAll();
    }
    window.addEventListener?.('pagehide', onPageHide);
    window.addEventListener?.('beforeunload', onPageHide);

    // Bind Phase 5A tap + Phase 5B Pointer Events drag (drop zones = visible deck/boat frames)
    const interaction = interactionApi
      ? interactionApi.attachTapHandlers({
          deckEl: grid,
          boatEl: boatCargo,
          deckDropEl: deckFrame,
          boatDropEl: boatFrame,
          cargoApi,
          controller,
          rules: config.rules
        })
      : null;

    let lastRenderedPhase = null;
    function syncDialog(snap) {
      const { phase, capacity, selectedIds, items, result } = snap.state;
      const { totalWeight, totalValue } = snap.totals;
      if (phase !== 'result') clearCountUp();

      if (phase === 'confirming') {
        dialog.classList.remove('isResult');
        dlgTitle.textContent = snap.claimStatus === 'failed' ? 'บันทึกไม่สำเร็จ' : 'ยืนยันออกเรือ?';
        dlgTier.hidden = true;
        dlgStars.hidden = true;
        dlgDetails.hidden = true;
        dlgDetails.replaceChildren();
        dlgBody.textContent =
          'เลือก ' + selectedIds.length + ' ชิ้น · น้ำหนัก ' + totalWeight + ' / ' + capacity + ' กก. · มูลค่า ' + totalValue + ' เหรียญ';
        if (snap.claimStatus === 'failed' && snap.claimError) {
          dlgNote.textContent = snap.claimError;
        } else if (snap.session && snap.session.liveReward) {
          dlgNote.textContent = 'ยืนยันแล้วจะรับเหรียญจริงและเรือสินค้าจะออกหนี';
        } else if (snap.session) {
          dlgNote.textContent = 'โหมดทดสอบ/เดโม: ไม่เปลี่ยนแปลงเซฟหลัก';
        } else {
          dlgNote.textContent = 'โหมดทดสอบ: ยังไม่จ่ายเหรียญจริงและไม่บันทึกเซฟ';
        }
        dlgCancel.hidden = false;
        dlgCancel.textContent = 'ยกเลิก';
        dlgConfirm.disabled = false;
        dlgConfirm.textContent = snap.claimStatus === 'failed' ? 'ลองบันทึกอีกครั้ง' : 'ยืนยันออกเรือ';
        if (!dialog.open && typeof dialog.showModal === 'function') dialog.showModal();
      } else if (phase === 'sailing') {
        dialog.classList.remove('isResult');
        if (dialog.open) dialog.close();
      } else if (phase === 'result' && result) {
        if (lastRenderedPhase === 'result' && dialog.open) return;
        dialog.classList.add('isResult');
        const thaiTitle = TIER_TITLES_TH[result.tierLabel] || result.tierLabel || 'สรุปผลการขน';
        dlgTitle.textContent = thaiTitle;
        dlgTier.textContent = result.tierLabel;
        dlgTier.hidden = false;
        dlgTier.dataset.perfect = result.isPerfect ? 'true' : 'false';

        // Stars (reuse QuizIcons '⭐')
        dlgStars.hidden = false;
        dlgStars.setAttribute('aria-label', result.stars + ' จาก 3 ดาว');
        let starsHtml = '';
        for (let i = 0; i < 3; i++) starsHtml += starSvg(i < result.stars);
        dlgStars.innerHTML = starsHtml;

        // Floor with tiny epsilon so floating-point 0.6/0.9 stays exact while 0.899 displays 89% (never rounds across tiers).
        const pctOpt = Math.floor((result.ratio || 0) * 100 + 1e-9);
        dlgBody.textContent =
          'น้ำหนัก ' + result.totalWeight + ' / ' + capacity + ' กก. · มูลค่า ' + result.totalValue + ' / ' + result.optimalValue + ' เหรียญ (' + pctOpt + '%)';

        // Read all reward numbers directly from engine result (never recompute scores in UI)
        const detailsNodes = [];
        const rewardBox = document.createElement('div');
        rewardBox.className = 'mrResultReward';
        const coinTotal = document.createElement('strong');
        coinTotal.className = 'mrResultCoins';
        coinTotal.textContent = String(result.coinsEarned);
        const coinLine = document.createElement('div');
        coinLine.className = 'mrResultCoinLine';
        const bigCoin = document.createElement('span');
        bigCoin.className = 'mrCoinIcon mrBigCoin';
        bigCoin.innerHTML = coinSvg();
        const coinSuffix = snap.claimStatus === 'paid' ? ' เหรียญ' : ' เหรียญ (จำลอง)';
        coinLine.append(bigCoin, coinTotal, coinSuffix);
        const bonusLine = document.createElement('div');
        bonusLine.className = 'mrResultBonus';
        bonusLine.textContent =
          'มูลค่าสินค้า ' + result.totalValue + ' · โบนัส +' + result.bonusCoins +
          (config.reward && config.reward.maxCoins !== null ? ' · เพดาน ' + config.reward.maxCoins : '');
        rewardBox.append(coinLine, bonusLine);
        detailsNodes.push(rewardBox);

        // Selected items
        const chosenWrap = document.createElement('div');
        chosenWrap.className = 'mrResultSection';
        const chosenHead = document.createElement('h3');
        chosenHead.textContent = 'สินค้าที่เลือก (' + selectedIds.length + ' ชิ้น)';
        chosenWrap.append(chosenHead, buildCargoChipList(items, selectedIds));
        detailsNodes.push(chosenWrap);

        // Best solution reveal ONLY when not Perfect and showBestSolution is enabled
        if (!result.isPerfect && config.display && config.display.showBestSolution) {
          const optIds = result.optimalIds || [];
          const byId = new Map(items.map(x => [x.id, x]));
          const optWeight = optIds.reduce((s, id) => s + (byId.get(id)?.weight || 0), 0);
          const optWrap = document.createElement('div');
          optWrap.className = 'mrResultSection isOptimal';
          const optHead = document.createElement('h3');
          optHead.textContent = 'เฉลยชุดที่ดีที่สุด: ' + optWeight + ' กก. · ' + result.optimalValue + ' เหรียญ';
          optWrap.append(optHead, buildCargoChipList(items, optIds));
          if (Array.isArray(result.optimalSets) && result.optimalSets.length > 1) {
            const tieNote = document.createElement('p');
            tieNote.className = 'mrResultTieNote';
            tieNote.textContent = 'มี ' + result.optimalSets.length + ' ชุดที่ได้มูลค่าสูงสุดเท่ากัน (แสดงตัวอย่างหนึ่งวิธี)';
            optWrap.append(tieNote);
          }
          detailsNodes.push(optWrap);
        }

        dlgDetails.replaceChildren(...detailsNodes);
        dlgDetails.hidden = false;

        if (snap.claimStatus === 'paid') {
          dlgNote.textContent = 'ได้รับ ' + result.coinsEarned + ' เหรียญเข้าคลังและบันทึกแล้ว!';
        } else if (snap.claimStatus === 'demo') {
          dlgNote.textContent = 'โหมดทดสอบ/เดโม: ไม่เปลี่ยนแปลงเซฟหลัก';
        } else {
          dlgNote.textContent = 'โหมดทดสอบ: ยังไม่จ่ายเหรียญจริงและไม่บันทึกเซฟ';
        }
        dlgCancel.hidden = true;
        dlgConfirm.disabled = false;
        dlgConfirm.textContent = snap.completed ? 'กลับแผนที่' : 'กลับไปจัดใหม่';
        if (!dialog.open && typeof dialog.showModal === 'function') dialog.showModal();

        clearCountUp();
        if (animator && typeof animator.playCountUp === 'function') {
          stopCountUp = animator.playCountUp(result.coinsEarned, val => {
            coinTotal.textContent = String(val);
          }, config.animation?.countRewardMs);
        } else {
          coinTotal.textContent = String(result.coinsEarned);
        }
      } else if (dialog.open) {
        dialog.close();
      }
      lastRenderedPhase = phase;
    }

    function update(snap) {
      const { state, totals, confirmCheck, feedback, lastEvent } = snap;
      const selectedSet = new Set(state.selectedIds);

      // Update deck slot state in place
      for (const [id, card] of deckButtons.entries()) {
        const loaded = selectedSet.has(id);
        card.classList.toggle('isLoaded', loaded);
        card.disabled = loaded || state.phase !== 'playing';
        card.setAttribute('aria-pressed', loaded ? 'true' : 'false');
      }

      // Sync boat cargo nodes in selection order (reusing existing DOM nodes)
      const activeNodes = [];
      for (const id of state.selectedIds) {
        const node = boatNodes.get(id);
        if (!node) continue;
        node.hidden = false;
        node.disabled = state.phase !== 'playing' || !config.rules.allowUndo;
        activeNodes.push(node);
      }
      for (const [id, node] of boatNodes.entries()) {
        if (!selectedSet.has(id)) node.hidden = true;
      }
      boatCargo.replaceChildren(...activeNodes);

      // Update boat sink transform based on current load ratio (separate from bob/sail)
      animator?.setBoatSink(totals.totalWeight, state.capacity);

      // Trigger crisp visual/audio feedback matching controller event.
      // Only tap actions fly from source->target; drag drops just pop cleanly in place.
      if (animator && lastEvent) {
        const evtItem = lastEvent.itemId ? state.items.find(x => x.id === lastEvent.itemId) : null;
        const isTap = lastEvent.via !== 'drag';
        if (lastEvent.type === 'load') {
          const targetBoat = boatNodes.get(lastEvent.itemId);
          animator.playLoad(
            targetBoat,
            lastEvent.isFull,
            isTap ? deckButtons.get(lastEvent.itemId) : null,
            isTap ? (targetBoat || boatFrame) : null,
            isTap ? evtItem?.art : null
          );
        } else if (lastEvent.type === 'return') {
          const targetDeck = deckButtons.get(lastEvent.itemId);
          animator.playReturn(
            targetDeck,
            isTap ? boatFrame : null,
            isTap ? targetDeck : null,
            isTap ? evtItem?.art : null
          );
        } else if (lastEvent.type === 'reset') animator.playReset(grid);
        else if (lastEvent.type === 'overweight') animator.playOverweight(deckButtons.get(lastEvent.itemId), weightWrap);
        else if (lastEvent.type === 'warn') animator.playOverweight(null, weightWrap);
        else if (lastEvent.type === 'sailReset') animator.resetBoatPosition();
      }

      // Update weight bar (show "เต็มพอดี" only once in feedbackEl)
      const pct = state.capacity > 0 ? Math.min(100, Math.round((totals.totalWeight / state.capacity) * 100)) : 0;
      weightValueStrong.textContent = totals.totalWeight + ' / ' + state.capacity + ' กก.';
      weightTrack.setAttribute('aria-valuenow', String(totals.totalWeight));
      weightFill.style.width = pct + '%';
      weightFill.classList.toggle('isMid', pct >= 70 && pct < 100);
      weightFill.classList.toggle('isFull', totals.isFull);
      weightWrap.classList.toggle('isWarning', feedback.kind === 'error');

      // Update feedback line
      feedbackEl.textContent = feedback.text || '';
      feedbackEl.dataset.kind = feedback.kind || 'info';

      // Update footer
      totalText.textContent = String(totals.totalValue);
      totalPill.setAttribute('aria-label', 'มูลค่ารวม ' + totals.totalValue + ' เหรียญ');
      resetBtn.disabled = state.phase !== 'playing' || !config.rules.allowReset || totals.count === 0;
      sailBtn.disabled = !confirmCheck.ok;

      syncDialog(snap);
    }

    const unsubscribe = controller.subscribe(update);
    function arrive() {
      animator?.playArrival();
      speakIntroOnce();
    }
    if (document.getElementById('loading')) {
      document.addEventListener('merchant-raid-ready', arrive, { once: true });
    } else arrive();
    return Object.freeze({
      controller,
      animator,
      destroy() {
        stopSpeech();
        document.removeEventListener('merchant-raid-ready', arrive);
        if (cardSize) cardSize.disconnect();
        clearCountUp();
        window.removeEventListener?.('pagehide', onPageHide);
        window.removeEventListener?.('beforeunload', onPageHide);
        unsubscribe();
        interaction?.unbind();
        animator?.destroy();
        document.documentElement?.classList?.remove('mrMotionOff');
        main.classList?.remove('mrMotionOff');
        controller.destroy();
      }
    });
  }

  let instance = null;
  let pendingHandshakeCleanup = null;

  function showConnectError(main) {
    if (!main) return;
    const box = document.createElement('div');
    box.className = 'mrDialog';
    box.style.margin = 'auto';
    box.setAttribute('role', 'alert');
    const title = document.createElement('h2');
    title.textContent = 'เชื่อมต่อแผนที่ไม่สำเร็จ';
    const msg = document.createElement('p');
    msg.textContent = 'ไม่ได้รับข้อมูลเรือสินค้าจากแผนที่ กรุณากดปุ่มกลับแล้วลองใหม่อีกครั้ง';
    box.append(title, msg);
    main.replaceChildren(box);
  }

  function requestParentSessionViaPostMessage(onSession, onTimeout) {
    if (typeof window === 'undefined' || !window.parent || window.parent === window) {
      onTimeout?.();
      return;
    }
    const localFile = location.protocol === 'file:' || location.origin === 'null';
    const targetOrigin = localFile ? '*' : location.origin;
    let settled = false;
    let activeVisitId = null;
    let claimResolver = null;

    function finish(session) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (!session) window.removeEventListener?.('message', onMessage);
      if (session) onSession(session);
      else onTimeout?.();
    }

    function onMessage(event) {
      const originOk = localFile ? event.origin === 'null' : event.origin === location.origin;
      if (event.source !== window.parent || !originOk) return;
      const data = event.data;
      if (!settled && data?.type === 'merchant-raid-init' && data.challenge && typeof data.visitId === 'string') {
        activeVisitId = data.visitId;
        finish({
          mode: 'map',
          visitId: activeVisitId,
          difficulty: data.difficulty,
          challenge: data.challenge,
          liveReward: !!data.liveReward,
          claim(payload) {
            return new Promise(resolve => {
              if (claimResolver) {
                resolve({ ok: false, reason: 'claim_in_flight' });
                return;
              }
              claimResolver = resolve;
              window.parent.postMessage({
                type: 'merchant-raid-claim',
                visitId: activeVisitId,
                selectedIds: payload?.selectedIds || []
              }, targetOrigin);
            });
          }
        });
        return;
      }
      if (
        data?.type === 'merchant-raid-claim-result' &&
        claimResolver &&
        activeVisitId !== null &&
        data.visitId === activeVisitId
      ) {
        const resolve = claimResolver;
        claimResolver = null;
        resolve(data);
      }
    }

    const timer = setTimeout(() => finish(null), configApi.MAP.handshakeMs);
    window.addEventListener?.('message', onMessage);
    pendingHandshakeCleanup = () => {
      clearTimeout(timer);
      window.removeEventListener?.('message', onMessage);
      if (claimResolver) {
        claimResolver({ ok: false, reason: 'closed' });
        claimResolver = null;
      }
    };
    window.parent.postMessage({ type: 'merchant-raid-ready' }, targetOrigin);
  }

  function init() {
    if (pendingHandshakeCleanup) {
      pendingHandshakeCleanup();
      pendingHandshakeCleanup = null;
    }
    if (instance) instance.destroy();
    const main = document.getElementById('raidMain');
    const directSession = readRaidSession();
    const params = new URLSearchParams(location.search || '');
    const fromMap = params.get('from') === 'map';
    if (!directSession && fromMap && typeof window !== 'undefined' && window.parent && window.parent !== window) {
      requestParentSessionViaPostMessage(
        session => {
          if (instance) instance.destroy();
          instance = mount(main, location.search, session);
        },
        () => showConnectError(main)
      );
      return null;
    }
    instance = mount(main, location.search, directSession);
    return instance;
  }

  window.MerchantRaidUI = Object.freeze({ mount, init, getInstance: () => instance });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
