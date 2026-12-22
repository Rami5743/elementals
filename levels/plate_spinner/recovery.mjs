// Recovery proofs for Plate Spinner: `node levels/plate_spinner/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then carries on, and must still win. Exits non-zero if any fails.
//
// 1. Air misses a rewind halfway up: a clock runs out and the lift sinks back while it is off.
//    She winds it again and the lift climbs on from wherever it had sunk to. Nothing is lost.
// 2. Air gives up the juggle altogether halfway up: the lift goes all the way back down with Fire
//    and Water on it. She starts the juggle again from scratch.
// 3. Water goes home as soon as the torch is lit, so the ice has thawed when Air gets there. Air
//    waits at the low roof; Water wades back to the pad and freezes it again.
// 4. Water steps off the lift on the wrong side at the top and, once the lift has sunk, falls
//    back down its open shaft. Air, still at the bottom, juggles again and sends her back up.
import fs from 'node:fs';
import { Director, FOREVER, IN_RIGHT, TILE, go, until } from '../../kit.mjs';
import { solutions, air, airFromTheJuggle, fire, water, hop, hopTo, juggle, liftUp, allHome } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const liftY = (c) => c.ent('lift').s.y / TILE;

// ---- 1 -------------------------------------------------------------------------------------
function* airMissesOne(c) {
  yield* until(c, () => c.player('fire').x >= 20 * TILE && c.player('water').x >= 20 * TILE, 0, 900, 'the riders');
  yield* juggle(c, (c2) => liftY(c2) <= 12);
  // stands still until one clock has run out and the lift has sunk back a tile
  let low = liftY(c);
  yield* until(c, () => { low = Math.min(low, liftY(c)); return liftY(c) >= low + 1; }, 0, 900, 'the lift to sink');
  yield* airFromTheJuggle(c);
}

// ---- 2 -------------------------------------------------------------------------------------
function* airGivesUp(c) {
  yield* until(c, () => c.player('fire').x >= 20 * TILE && c.player('water').x >= 20 * TILE, 0, 900, 'the riders');
  yield* juggle(c, (c2) => liftY(c2) <= 11);
  yield* until(c, () => liftY(c) >= 19, 0, 1500, 'the lift to come all the way back down');
  yield* airFromTheJuggle(c);
}

// ---- 3 -------------------------------------------------------------------------------------
function* waterLeavesEarly(c) {
  yield* go(c, 24);
  yield* go(c, 21);
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to reach the top');
  yield* go(c, 31);
  yield* until(c, () => c.ent('torch').s.on === 1, 0, 1500, 'the torch');
  yield* go(c, 34); // home too soon
  yield* until(c, () => c.player('air').x + 10 >= 22 * TILE && c.player('air').y < 6 * TILE && c.ent('pool').s.on === 0, 0, 3000, 'Air stuck at the thawed pool');
  yield* go(c, 31); // back through her water to the pad
  yield* until(c, () => c.player('air').x > 32 * TILE, 0, 3000, 'Air to cross');
  yield* go(c, 34);
  yield* until(c, () => allHome(c), 0, FOREVER, 'everyone home');
}

// ---- 4 -------------------------------------------------------------------------------------
function* waterFallsBack(c) {
  yield* go(c, 24);
  yield* go(c, 21);
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to reach the top');
  yield* until(c, () => c.player('fire').x > 22.6 * TILE, 0, 300, 'Fire to step off');
  yield* go(c, 18); // off on the wrong side
  yield* until(c, () => liftY(c) >= 8, 0, 1500, 'the lift to sink away');
  yield* go(c, 20.5); // walks into the open shaft
  yield* until(c, () => c.me.y > 15 * TILE && c.me.grounded === 1, 0, 900, 'Water to land at the bottom');
  yield* until(c, () => liftY(c) >= 19, 0, 1500, 'the lift to be back down');
  yield* go(c, 21);
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to reach the top again');
  yield* go(c, 31);
  yield* until(c, () => c.player('air').x > 32 * TILE, 0, 3000, 'Air to cross the ice');
  yield* go(c, 34);
  yield* until(c, () => allHome(c), 0, FOREVER, 'everyone home');
}
function* airJugglesTwice(c) {
  yield* until(c, () => c.player('fire').x >= 20 * TILE && c.player('water').x >= 20 * TILE, 0, 900, 'the riders');
  yield* juggle(c, (c2) => liftUp(c2) && c2.player('water').x < 19 * TILE && c2.player('fire').x > 22.6 * TILE);
  yield* until(c, () => c.player('water').y > 15 * TILE && c.player('water').x >= 20 * TILE && liftY(c) >= 19, 0, 2400, 'Water back on the lift at the bottom');
  yield* airFromTheJuggle(c); // the whole of her part again: juggle, gem, breeze, ice
}

function* fireMakesWay(c) {
  yield* go(c, 9);
  yield* hop(c);
  yield* until(c, () => c.player('water').x >= 20 * TILE, 0, 900, 'Water to board');
  yield* go(c, 20.3, { tol: 4 });
  yield* until(c, () => liftUp(c), 0, FOREVER, 'the lift to reach the top');
  yield* go(c, 23);
  // Water is back at the bottom: wait for her to come up again, then step back out of the
  // one-tile mouth (over her, where the hall is tall) so she can wade through first.
  yield* until(c, () => c.player('water').y > 15 * TILE, 0, 1500, 'Water to fall');
  yield* until(c, () => liftUp(c) && c.player('water').y < 6 * TILE, 0, FOREVER, 'Water up again');
  yield* go(c, 18.5);
  yield* until(c, () => c.player('water').x > 25 * TILE, 0, 900, 'Water into the corridor');
  yield* hopTo(c, 23); // over the lift shaft if it has gone down meanwhile
  yield* until(c, () => c.ent('pool').s.on === 1, 0, FOREVER, 'the pool to freeze');
  yield* go(c, 30);
  yield* hopTo(c, 32.5);
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 120, 'the torch');
  yield* go(c, 38);
  yield* until(c, () => allHome(c), 0, FOREVER, 'everyone home');
}

const traps = {
  'Air misses a rewind halfway up': { fire, water, air: airMissesOne },
  'Air gives up the juggle halfway up': { fire, water, air: airGivesUp },
  'Water goes home before Air has crossed the ice': { fire, water: waterLeavesEarly, air },
  'Water falls back down the lift shaft': { fire: fireMakesWay, water: waterFallsBack, air: airJugglesTwice },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, set.elements);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
