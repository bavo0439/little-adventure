// Merchant Raid — Reusable SVG cargo artwork for all 10 item keys (UMD, no DOM side effects on load).
(function (root, factory) {
  const quizIcons = typeof QuizIcons !== 'undefined' ? QuizIcons : (root && root.QuizIcons);
  const currencyIcons = typeof CurrencyIcons !== 'undefined' ? CurrencyIcons : (root && root.CurrencyIcons);
  const api = factory(quizIcons, currencyIcons);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.MerchantRaidCargo = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (QuizIcons, CurrencyIcons) {
  'use strict';

  const KEYS = Object.freeze([
    'diamond',
    'ring',
    'coins',
    'silk',
    'vase',
    'trophy',
    'spice',
    'crown',
    'barrel',
    'chest'
  ]);

  const ID_PREFIX = 'cargo-item-';
  const INK = '#5d2d12';

  // Reuse metadata for Phase 2C audit & preview notes.
  const REUSE_NOTES = Object.freeze({
    diamond: 'REUSE QuizIcons.shape("💎") when loaded (fallback identical path)',
    ring: 'NEW paper-craft gold ring with aqua gem',
    coins: 'EXTEND new cloth pouch + CurrencyIcons.coinSvgInner() when loaded (fallback mini coin)',
    silk: 'NEW rolled crimson & cream silk bolt with gold tie',
    vase: 'NEW cream & teal porcelain merchant vase with gold rim',
    trophy: 'NEW golden two-handle trophy cup',
    spice: 'NEW plump burlap spice sack tied with hemp rope',
    crown: 'EXTEND art/buttons.js strokes["👑"] silhouette filled with gold & gems (no DOM script loaded)',
    barrel: 'EXTEND art.js #float barrel geometry without water/sparkles/IDs',
    chest: 'NEW lightweight closed oak chest (TreasureArt canvas sprite deferred for result screen)'
  });

  function diamondBody() {
    // Prefer shared QuizIcons diamond shape (viewBox 0 0 100 100), tinted crisp for deck visibility.
    const base =
      QuizIcons && typeof QuizIcons.shape === 'function' && QuizIcons.shape('💎')
        ? QuizIcons.shape('💎')
        : '<path fill="#63d5ef" d="M7 38L24 16H76L93 38L50 86Z"/><path d="M7 38H93M50 86L32 38L50 16L68 38L50 86"/>';
    return (
      '<ellipse cx="50" cy="88" rx="22" ry="6" fill="#4a240e" opacity="0.22"/>' +
      '<g fill="none" stroke="#1b4d63" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">' +
      base +
      '<path fill="#c8f8ff" opacity="0.8" stroke="none" d="M26 20H46L34 36H13Z"/>' +
      '<path fill="#2ca4c9" opacity="0.45" stroke="none" d="M68 38H89L50 82Z"/>' +
      '<path fill="#ffffff" opacity="0.7" stroke="none" d="M36 40H48L50 74Z"/>' +
      '<path fill="#fffbe0" stroke="#e5a017" stroke-width="1.4" d="M78 16 Q80 23 87 25 Q80 27 78 34 Q76 27 69 25 Q76 23 78 16 Z"/>' +
      '<circle cx="23" cy="28" r="2.6" fill="#ffffff" stroke="none"/>' +
      '</g>'
    );
  }

  function ringBody() {
    return (
      '<ellipse cx="50" cy="86" rx="25" ry="6.5" fill="#4a240e" opacity="0.22"/>' +
      '<circle cx="50" cy="56" r="26" fill="none" stroke="' + INK + '" stroke-width="15"/>' +
      '<circle cx="50" cy="56" r="26" fill="none" stroke="#ffcf48" stroke-width="9.5"/>' +
      '<path d="M28 52 A23 23 0 0 1 56 31" fill="none" stroke="#fff6b8" stroke-width="3.2" stroke-linecap="round"/>' +
      '<rect x="39" y="24" width="22" height="11" rx="4" fill="#d98c24" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M35 19 L43 9 H57 L65 19 L50 31 Z" fill="#5ce0d0" stroke="#184f46" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M41 19 L45 12 H53 L50 20 Z" fill="#d8fffb" opacity="0.85"/>' +
      '<path d="M74 12 Q75 18 81 20 Q75 22 74 28 Q72 22 66 20 Q72 18 74 12 Z" fill="#fffbe0" stroke="#e5a017" stroke-width="1.4"/>'
    );
  }

  function miniCoinInner() {
    if (CurrencyIcons && typeof CurrencyIcons.coinSvgInner === 'function') {
      return CurrencyIcons.coinSvgInner();
    }
    return (
      '<circle cx="90" cy="96" r="72" fill="#e98210" stroke="#804113" stroke-width="5"/>' +
      '<circle cx="90" cy="87" r="72" fill="#ffce28" stroke="#8f4815" stroke-width="5"/>' +
      '<circle cx="90" cy="87" r="54" fill="#ffac17" stroke="#dd7610" stroke-width="4"/>' +
      '<path d="M36 60Q46 37 70 30" fill="none" stroke="#fffde0" stroke-width="6"/>'
    );
  }

  function coinsBody() {
    return (
      '<ellipse cx="50" cy="87" rx="30" ry="7" fill="#4a240e" opacity="0.24"/>' +
      '<path d="M35 28 L27 14 Q39 10 50 18 Q61 10 73 14 L65 28 Z" fill="#e7c694" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>' +
      '<path d="M32 32 C16 42 12 68 20 82 Q50 93 80 82 C88 68 84 42 68 32 Z" fill="#d9a566" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"/>' +
      '<path d="M26 42 C20 55 20 68 26 78 Q36 82 44 82 C36 68 34 52 38 36 Z" fill="#f3d4a2" opacity="0.55"/>' +
      '<path d="M31 32 Q50 38 69 32" fill="none" stroke="#a63c2c" stroke-width="7.5" stroke-linecap="round"/>' +
      '<path d="M31 32 Q50 38 69 32" fill="none" stroke="#e45d43" stroke-width="3.5" stroke-linecap="round"/>' +
      '<g transform="translate(32 42) scale(0.20)">' + miniCoinInner() + '</g>' +
      '<path d="M62 76 Q66 78 70 76" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>'
    );
  }

  function silkBody() {
    return (
      '<ellipse cx="50" cy="84" rx="34" ry="7" fill="#4a240e" opacity="0.24"/>' +
      '<g transform="rotate(-14 50 52)" stroke-linejoin="round" stroke-linecap="round">' +
      '<rect x="13" y="34" width="70" height="36" rx="16" fill="#c9433b" stroke="' + INK + '" stroke-width="3.6"/>' +
      '<path d="M20 42 H74 Q76 48 72 52 H20 Z" fill="#eb6c60" opacity="0.72"/>' +
      '<path d="M22 62 H74" fill="none" stroke="#85221d" stroke-width="4" opacity="0.45"/>' +
      '<rect x="42" y="33" width="12" height="38" rx="3" fill="#ffcf48" stroke="' + INK + '" stroke-width="2.8"/>' +
      '<path d="M48 33 C40 22 31 24 37 33 M48 33 C56 22 65 24 59 33" fill="#ffcf48" stroke="' + INK + '" stroke-width="2.6"/>' +
      '<ellipse cx="76" cy="52" rx="12" ry="18" fill="#fff3d1" stroke="' + INK + '" stroke-width="3.4"/>' +
      '<path d="M76 40 C83 40 84 62 75 62 C68 62 69 47 76 47 C80 47 80 56 75 56" fill="none" stroke="#c9433b" stroke-width="3"/>' +
      '</g>'
    );
  }

  function vaseBody() {
    return (
      '<ellipse cx="50" cy="88" rx="22" ry="6" fill="#4a240e" opacity="0.24"/>' +
      '<path d="M35 84 H65 L61 76 H39 Z" fill="#ffcf48" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M39 76 C18 68 18 42 36 33 L38 20 H62 L64 33 C82 42 82 68 61 76 Z" fill="#fff6e0" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"/>' +
      '<path d="M24 52 Q50 61 76 52 L73 63 Q50 72 27 63 Z" fill="#2e9b88" stroke="#184f46" stroke-width="2.2"/>' +
      '<path d="M37 33 Q50 39 63 33" fill="none" stroke="#2e9b88" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="50" cy="18" rx="16" ry="6.5" fill="#ffcf48" stroke="' + INK + '" stroke-width="3.2"/>' +
      '<ellipse cx="50" cy="18" rx="10" ry="3.2" fill="#8b4518"/>' +
      '<path d="M33 41 C28 48 28 58 32 65" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.82"/>' +
      '<circle cx="40" cy="58" r="2.6" fill="#fff6e0"/>' +
      '<circle cx="50" cy="60" r="2.6" fill="#fff6e0"/>' +
      '<circle cx="60" cy="58" r="2.6" fill="#fff6e0"/>'
    );
  }

  function trophyBody() {
    return (
      '<ellipse cx="50" cy="88" rx="24" ry="6" fill="#4a240e" opacity="0.24"/>' +
      '<path d="M29 22 C10 22 10 49 30 49" fill="none" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M29 22 C10 22 10 49 30 49" fill="none" stroke="#f5b828" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M71 22 C90 22 90 49 70 49" fill="none" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M71 22 C90 22 90 49 70 49" fill="none" stroke="#f5b828" stroke-width="4.5" stroke-linecap="round"/>' +
      '<rect x="42" y="59" width="16" height="16" rx="3" fill="#e5a224" stroke="' + INK + '" stroke-width="3.2"/>' +
      '<rect x="29" y="74" width="42" height="12" rx="4" fill="#c97d1d" stroke="' + INK + '" stroke-width="3.4"/>' +
      '<path d="M25 16 H75 L69 44 C66 57 58 63 50 63 C42 63 34 57 31 44 Z" fill="#ffcf48" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"/>' +
      '<path d="M32 21 H42 L40 48 C36 45 34 38 32 21 Z" fill="#fff7be" opacity="0.82"/>' +
      '<path d="M50 28 L53 35 L60 36 L55 41 L56 48 L50 44 L44 48 L45 41 L40 36 L47 35 Z" fill="#fff8d6" stroke="#b56a12" stroke-width="1.6"/>'
    );
  }

  function spiceBody() {
    return (
      '<ellipse cx="50" cy="87" rx="29" ry="7" fill="#4a240e" opacity="0.24"/>' +
      '<path d="M34 30 L28 16 Q42 12 50 20 Q58 12 72 16 L66 30 Z" fill="#d9a566" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>' +
      '<path d="M30 33 C15 48 16 74 26 83 Q50 92 74 83 C84 74 85 48 70 33 Z" fill="#c68f52" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"/>' +
      '<path d="M25 46 C20 58 22 72 29 79 Q36 82 40 81 C34 69 33 55 37 40 Z" fill="#e6be86" opacity="0.58"/>' +
      '<path d="M31 33 Q50 40 69 33" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M31 33 Q50 40 69 33" fill="none" stroke="#f7e8c4" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M36 66 Q50 44 64 66 Q50 74 36 66 Z" fill="#d95f24" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<circle cx="46" cy="60" r="2.2" fill="#ffcf48"/>' +
      '<circle cx="53" cy="56" r="2.2" fill="#ffcf48"/>' +
      '<circle cx="56" cy="63" r="2" fill="#ffd9a0"/>'
    );
  }

  function crownBody() {
    // Extended from art/buttons.js strokes['👑'] silhouette scaled onto 100x100 with warm paper-craft fill.
    return (
      '<ellipse cx="50" cy="84" rx="30" ry="6.5" fill="#4a240e" opacity="0.24"/>' +
      '<path d="M21 67 L11 26 L34 45 L50 15 L66 45 L89 26 L79 67 Z" fill="#ffcf48" stroke="' + INK + '" stroke-width="3.8" stroke-linejoin="round"/>' +
      '<path d="M25 63 L18 35 L35 49 L50 22 L46 63 Z" fill="#fff4ae" opacity="0.58"/>' +
      '<rect x="21" y="66" width="58" height="14" rx="5" fill="#e59f20" stroke="' + INK + '" stroke-width="3.6"/>' +
      '<path d="M28 71 H72" fill="none" stroke="#fff3b5" stroke-width="2.6" stroke-linecap="round" opacity="0.72"/>' +
      '<circle cx="11" cy="24" r="5" fill="#fff3b5" stroke="' + INK + '" stroke-width="2.6"/>' +
      '<circle cx="50" cy="14" r="5.5" fill="#fff3b5" stroke="' + INK + '" stroke-width="2.6"/>' +
      '<circle cx="89" cy="24" r="5" fill="#fff3b5" stroke="' + INK + '" stroke-width="2.6"/>' +
      '<circle cx="34" cy="73" r="3.8" fill="#2e9b88" stroke="#184f46" stroke-width="1.8"/>' +
      '<circle cx="50" cy="73" r="4.4" fill="#d94438" stroke="#6b1d17" stroke-width="1.8"/>' +
      '<circle cx="66" cy="73" r="3.8" fill="#2e9b88" stroke="#184f46" stroke-width="1.8"/>'
    );
  }

  function barrelBody() {
    // Adapted from art.js #float barrel geometry without water, sparkles or document IDs.
    return (
      '<ellipse cx="50" cy="87" rx="28" ry="7" fill="#4a240e" opacity="0.24"/>' +
      '<path d="M26 22 Q12 52 26 80 Q50 91 74 80 Q88 52 74 22 Z" fill="#b85a24" stroke="' + INK + '" stroke-width="3.8" stroke-linejoin="round"/>' +
      '<path d="M26 22 Q16 52 28 78 Q38 83 45 83 Q38 52 40 24 Z" fill="#d9832c" opacity="0.55"/>' +
      '<path d="M36 25 Q28 52 37 82 M50 26 V85 M64 25 Q72 52 63 82" fill="none" stroke="#793718" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M19 36 Q50 47 81 36" fill="none" stroke="#433442" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M19 67 Q50 78 81 67" fill="none" stroke="#433442" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M20 34 Q50 44 80 34 M20 65 Q50 75 80 65" fill="none" stroke="#ffe082" stroke-width="2.4" stroke-linecap="round"/>' +
      '<ellipse cx="50" cy="22" rx="24" ry="8.5" fill="#693119" stroke="#ffbc48" stroke-width="4.2"/>' +
      '<ellipse cx="50" cy="22" rx="18" ry="5" fill="#8b4518"/>'
    );
  }

  function chestBody() {
    // Lightweight paper-craft closed oak chest (target 8–20 elements).
    return (
      '<ellipse cx="50" cy="87" rx="36" ry="7" fill="#4a240e" opacity="0.24"/>' +
      '<rect x="14" y="42" width="72" height="39" rx="6" fill="#a9521a" stroke="' + INK + '" stroke-width="3.6"/>' +
      '<path d="M14 44 C14 23 24 19 50 19 C76 19 86 23 86 44 Z" fill="#d9832c" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"/>' +
      '<path d="M22 28 Q50 22 78 28" fill="none" stroke="#f6c46d" stroke-width="3.5" stroke-linecap="round" opacity="0.72"/>' +
      '<path d="M14 44 H86" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
      '<rect x="26" y="21" width="9" height="60" rx="2" fill="#ffcf48" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<rect x="65" y="21" width="9" height="60" rx="2" fill="#ffcf48" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<rect x="14" y="41" width="72" height="6" rx="2" fill="#ffcf48" stroke="' + INK + '" stroke-width="2.4"/>' +
      '<rect x="42" y="38" width="16" height="19" rx="4" fill="#fff0a6" stroke="' + INK + '" stroke-width="2.8"/>' +
      '<circle cx="50" cy="46" r="2.6" fill="' + INK + '"/>' +
      '<path d="M50 48 V52" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>'
    );
  }

  const builders = Object.freeze({
    diamond: diamondBody,
    ring: ringBody,
    coins: coinsBody,
    silk: silkBody,
    vase: vaseBody,
    trophy: trophyBody,
    spice: spiceBody,
    crown: crownBody,
    barrel: barrelBody,
    chest: chestBody
  });

  function assertKey(key) {
    if (!Object.prototype.hasOwnProperty.call(builders, key)) {
      throw new Error('Unknown Merchant Raid cargo art key: ' + key);
    }
    return key;
  }

  function itemMarkup(key) {
    return builders[assertKey(key)]();
  }

  function defsMarkup() {
    const symbols = KEYS.map(
      key => '<g id="' + ID_PREFIX + key + '">' + itemMarkup(key) + '</g>'
    ).join('');
    return '<defs id="cargo-item-defs">' + symbols + '</defs>';
  }

  function ensureDefs(targetSvg) {
    if (!targetSvg || typeof targetSvg.querySelector !== 'function') {
      return defsMarkup();
    }
    let defs = targetSvg.querySelector('#cargo-item-defs');
    if (defs) return defs;
    if (typeof document === 'undefined') return null;
    defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.id = 'cargo-item-defs';
    defs.innerHTML = KEYS.map(
      key => '<g id="' + ID_PREFIX + key + '">' + itemMarkup(key) + '</g>'
    ).join('');
    targetSvg.prepend(defs);
    return defs;
  }

  function useMarkup(key, attrs) {
    assertKey(key);
    const extra = attrs
      ? Object.entries(attrs)
          .filter(([, v]) => v !== undefined && v !== null && v !== '')
          .map(([k, v]) => ' ' + k + '="' + String(v).replace(/"/g, '&quot;') + '"')
          .join('')
      : '';
    return '<use href="#' + ID_PREFIX + key + '"' + extra + '/>';
  }

  function svgMarkup(key, opts) {
    assertKey(key);
    const size = opts && opts.size ? ' width="' + opts.size + '" height="' + opts.size + '"' : '';
    const label = opts && opts.label ? ' role="img" aria-label="' + String(opts.label).replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"';
    const cls = opts && opts.className ? ' class="' + String(opts.className).replace(/"/g, '&quot;') + '"' : '';
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"' +
      size +
      cls +
      label +
      '>' +
      itemMarkup(key) +
      '</svg>'
    );
  }

  function elementCount(key) {
    const body = itemMarkup(key);
    return (body.match(/<(path|rect|circle|ellipse|polygon|polyline|line)\b/g) || []).length;
  }

  return Object.freeze({
    KEYS,
    ID_PREFIX,
    REUSE_NOTES,
    itemMarkup,
    defsMarkup,
    ensureDefs,
    useMarkup,
    svgMarkup,
    elementCount
  });
});
