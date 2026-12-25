// Classic script so the game works when index.html is opened directly from disk.
const PirateNavigation = (() => {
  'use strict';

  // Both north and the island bearing use clockwise quarter turns.
  const directions = ['เหนือ','ตะวันออก','ใต้','ตะวันตก'];
  const vectors = [[0,-1],[1,0],[0,1],[-1,0]];
  const minDistance = 520, maxDistance = 820, minChange = 100;
  const revealRange = 170;

  function generate({width, height, islands, safe, clearLine, previous, random = Math.random}) {
    const integer = (min, max) => min + Math.floor(random() * (max - min + 1));
    function shuffle(list) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = integer(0, i);
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    }
    const old = previous?.navigation;
    const north = old ? (old.north + integer(1, 3)) % 4 : integer(0, 3);
    const bearings = shuffle(directions.map((_, i) => i).filter(i => i !== old?.bearing));
    const references = shuffle(islands.slice(0,-1).map((_,i)=>i)); // Animal islands only.
    const water = (x, y) => x >= 110 && x <= width - 110 && y >= 165 && y <= height - 110
      && safe(x, y) && safe(x - 32, y) && safe(x + 32, y)
      && safe(x, y - 50) && safe(x, y + 22);

    // Search outwards from a potential barrel for a navigable starting point.
    function findStart(bx, by) {
      const phase = integer(0, 359);
      for (let i = 0; i < 72; i++) {
        const angle = (phase + i * 137.5) * Math.PI / 180;
        const distance = integer(minDistance + 1, maxDistance - 1);
        const x = Math.round(bx + distance * Math.cos(angle));
        const y = Math.round(by + distance * Math.sin(angle));
        if (old && Math.hypot(x - old.x, y - old.y) < minChange) continue;
        if (water(x, y) && clearLine({x, y}, {x: bx, y: by})) return {x, y};
      }
    }

    // Try other islands and offsets if the ray hits land or the map edge.
    for (const bearing of bearings) {
      const [dx, dy] = vectors[(north + bearing) % 4];
      const offsets = shuffle(Array.from({length: 16}, (_, i) => 245 + i * 9));
      for (const reference of references) {
        const origin = islands[reference];
        for (const step of offsets) {
          const bx = origin.x + dx * step, by = origin.y + dy * step;
          if (!water(bx, by)) continue;
          if (old && Math.hypot(bx - previous.bx, by - previous.by) < minChange) continue;
          const start = findStart(bx, by);
          if (start) return {
            navigation: {north, bearing, reference, ...start},
            bx, by, barrelRevealed: false
          };
        }
      }
    }
    throw new Error('ไม่พบทางน้ำจากเกาะอ้างอิง');
  }

  function describe({north, bearing, reference}, islandNames) {
    const clue = 'ถังสมบัติอยู่ทางทิศ' + directions[bearing] + 'ของเกาะ' + islandNames[reference];
    return {angle: north * 90, northVector: vectors[north], clue};
  }

  function scopeRange(state, clearLine) {
    if (state.ashore != null) return 'hidden';
    if (state.ready || state.n) return 'collected';
    if (state.barrelRevealed) return 'found';
    const distance = Math.hypot(state.x - state.bx, state.y - state.by);
    return distance <= revealRange && clearLine(state, {x: state.bx, y: state.by}) ? 'ready' : 'searching';
  }

  return {generate, describe, scopeRange};
})();
