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
  return {prepare, water, approach, dock};
})();
