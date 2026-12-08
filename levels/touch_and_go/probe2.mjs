// scratch probe (not part of the level): the window of each high slot, for Air waiting at its edge
import fs from 'node:fs';
import { Director, IN_INTERACT, IN_LEFT, IN_JUMP, TILE, until, FOREVER } from '../../kit.mjs';
const base = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
// slot n: Air spawns on the tile east of it; Fire at the button presses at tick 20 (and again at 200
// for a release-type slot when `two`)
function trial(slot, k, presses) {
  const l = structuredClone(base);
  l.spawns = { fire: [38, 17], air: [slot + 1, 7] };
  const d = new Director(l, ['fire', 'air']);
  let res = 'fell';
  const fire = function* (c) {
    let t = 0;
    for (const p of presses) { while (t < p) { t++; yield 0; } yield IN_INTERACT; t++; }
    for (;;) yield 0;
  };
  const air = function* (c) {
    yield* until(c, () => c.me.x < (slot + 1) * TILE + 3, IN_LEFT, 60, 'edge');
    while (c.state?.tick ?? 0) break;
    let t = 0;
    while (t < k) { t++; yield 0; }
    for (let h = 0; h < 120; h++) {
      if (c.me.grounded === 1 && c.cx < slot * TILE - 4) { res = c.me.y < 8 * TILE ? 'ok' : 'fell'; break; }
      if (c.me.y > 9 * TILE) { res = 'fell'; break; }
      yield IN_LEFT | (h < 10 ? IN_JUMP : 0);
    }
    if (h_done()) {}
    for (;;) yield 0;
  };
  function h_done() { return false; }
  try { d.run({ fire, air }, { maxTicks: 700 }); } catch (e) { }
  return res;
}
const [slot, ...presses] = process.argv.slice(2).map(Number);
const ok = [];
for (let k = 0; k < 500; k += 4) if (trial(slot, k, presses) === 'ok') ok.push(k);
console.log(`slot ${slot}, presses at ${presses}: hops that work start at (ticks after spawn edge)`, ok.length ? `${ok[0]}..${ok[ok.length - 1]} (${ok.length} of 4-tick steps)` : 'none', JSON.stringify(ok));
