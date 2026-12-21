// Tower probe for Both Ends: `node levels/both_ends/tower-probe.mjs`. Places three or four players
// in a perfect column under the lift shaft (no climbing needed) and tries every jump timing on a
// grid. At the start the lift is parked at the top and its platform caps the shaft, so the best
// tower stops with Air's head against the platform: feet 11.63 tiles up, loft floor 13.
import fs from 'node:fs';
const K = new URL('../../', import.meta.url).pathname;
const { buildWorld, createState, stepGame, IN_JUMP, TILE } = await import(K + 'kit.mjs');
const level = JSON.parse(fs.readFileSync(K + 'levels/both_ends/level.json', 'utf8'));
const set = ['fire', 'water', 'earth', 'air'];
const world = buildWorld(level, set);
const idx = (e) => set.indexOf(e);
const H = { fire: 30, water: 30, earth: 30, air: 28 }, W = { fire: 22, water: 22, earth: 26, air: 20 };
function trial(order, xTile, baseBottom, d) {
  let s = createState(world);
  let b = baseBottom;
  for (const e of order) { const p = s.players[idx(e)]; p.x = xTile * TILE + 16 - W[e] / 2; p.y = b - H[e]; p.vx = 0; p.vy = 0; b = p.y; }
  // park the others far away
  for (const e of set) if (!order.includes(e)) { const p = s.players[idx(e)]; p.x = 15 * TILE; p.y = 19 * TILE - H[e]; }
  for (let t = 0; t < 10; t++) s = stepGame(world, s, [0, 0, 0, 0]);
  const top = s.players[idx(order[order.length - 1])];
  let best = 1e9;
  const starts = []; let acc = 0; for (let i = 0; i < order.length; i++) { starts.push(acc); acc += d[i] ?? 0; }
  for (let t = 0; t < 200; t++) {
    const inp = [0, 0, 0, 0];
    order.forEach((e, i) => { if (t >= starts[i] && t < starts[i] + 20) inp[idx(e)] = IN_JUMP; });
    s = stepGame(world, s, inp);
    { const q = s.players[idx(order[order.length - 1])]; best = Math.min(best, q.y + H[q.element]); }
  }
  return best;
}
const orders = [['water', 'fire', 'air'], ['fire', 'water', 'air'], ['earth', 'water', 'fire', 'air'], ['earth', 'fire', 'water', 'air'], ['water', 'earth', 'fire', 'air'], ['fire', 'water', 'earth', 'air']];
for (const [x, base, name] of [[3, 19 * TILE, 'under the capped lift shaft']]) {
  for (const o of orders) {
    let best = 1e9, arg;
    const R = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28];
    const ds = o.length === 3 ? R.flatMap((a) => R.map((b) => [a, b])) : R.flatMap((a) => R.flatMap((b) => [0, 4, 8, 12, 16, 20].map((c2) => [a, b, c2])));
    for (const d of ds) { const v = trial(o, x, base, d); if (v < best) { best = v; arg = d; } }
    console.log(name, o.join('>'), 'top feet reach', ((19 * TILE - best) / TILE).toFixed(2), 'tiles above hall floor; loft floor is 13.00', arg);
  }
}
