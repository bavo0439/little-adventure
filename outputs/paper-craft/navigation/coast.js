// Collision coordinates use the ship's waterline. The hull extends upwards
// from that point. Sails may overlap scenery, but the hull stays in water.
const Coast = (() => {
  let outline, rows;
  function prepare(shore, islands, height) {
    if (!outline) {
      const length = shore.getTotalLength();
      outline = [];
      for (let d = 0; d < length; d += 1.5) outline.push(shore.getPointAtLength(d));
    }
    rows = Array.from({length: height + 1}, () => []);
    for (const island of islands) {
      // Cache the blocked horizontal interval at each waterline for fast routing.
      const bands = [];
      for (const point of outline) {
        const x = island.x + point.x * island.s;
        const y = island.y + point.y * island.s;
        for (let j = Math.floor(y - 8); j <= Math.ceil(y + 42); j++) {
          if (!rows[j]) continue;
          const half = j < y + 20 ? 45 + (j - y + 8) * .5 : 59;
          const band = bands[j] ??= {left: Infinity, right: -Infinity};
          band.left = Math.min(band.left, x - half);
          band.right = Math.max(band.right, x + half);
        }
      }
      bands.forEach((band, j) => rows[j].push(band));
    }
  }

  function water(x, y) {
    return rows[Math.round(y)].every(b => x < b.left || x > b.right);
  }

  // Project a tap on the coast to the nearest navigable point around it.
  function approach(point, safe) {
    if (safe(point.x, point.y)) return point;
    const center = Math.round(point.y);
    const covers = b => point.x >= b.left && point.x <= b.right;
    // An inland tap can be several hundred units from water. Keep the old
    // tolerance for taps outside the playable sea, away from any island.
    let best, distance = rows[center]?.some(covers) ? Infinity : 100;
    function scan(y) {
      if (!rows[y]) return;
      const band = rows[y].find(covers);
      for (const x of band ? [band.left - 1, band.right + 1] : [point.x]) {
        const d = Math.hypot(x - point.x, y - point.y);
        if (d < distance && safe(x, y)) {
          best = {x, y};
          distance = d;
        }
      }
    }
    scan(center);
    // Once the vertical offset alone exceeds the best distance, no later
    // row can improve it. Allow half a row for fractional tap coordinates.
    for (let dy = 1; dy < rows.length && dy - .5 < distance; dy++) {
      scan(center - dy);
      scan(center + dy);
    }
    return best;
  }

  function dock(island) {
    const {end} = Archipelago.pier(island);
    const x = island.x + end.x * island.unit - 48;
    let y = Math.round(island.y + end.y * island.unit + 28);
    while (rows[y] && !water(x, y)) y++;
    return {x, y};
  }
  // Expand each shoreline into horizontal exclusion bands once per voyage.
  function offshore(islands, distance, height) {
    const blocked = Array.from({length: height + 1}, () => []);
    // Cover half the outline sample spacing, row rounding and line sampling.
    const radius = distance + .75 * Math.max(...islands.map(i=>i.s)) + .5 + 1;
    for (const island of islands) {
      const bands = [];
      for (const p of outline) {
        const x = island.x + p.x * island.s, y = island.y + p.y * island.s;
        const end = Math.min(height, Math.floor(y + radius));
        for (let j = Math.max(0, Math.ceil(y - radius)); j <= end; j++) {
          const dx = Math.sqrt(radius * radius - (y - j) ** 2);
          const band = bands[j] ??= {left: Infinity, right: -Infinity};
          band.left = Math.min(band.left, x - dx);
          band.right = Math.max(band.right, x + dx);
        }
      }
      bands.forEach((band, j) => blocked[j].push(band));
    }
    const clear = (x,y) => blocked[Math.round(y)].every(b => x < b.left || x > b.right);
    // Only the navy needs a sampling margin. Check the actual player threshold.
    function sheltered(x,y,limitDistance=distance) {
      if (limitDistance <= distance && clear(x,y)) return false;
      for (const island of islands) {
        const a = (x - island.x) / island.s, b = (y - island.y) / island.s;
        const limit = (limitDistance / island.s) ** 2;
        for (const p of outline) if ((a-p.x)**2 + (b-p.y)**2 <= limit) return true;
      }
      return false;
    }
    return {clear, sheltered};
  }
  return {prepare, water, approach, dock, offshore};
})();
