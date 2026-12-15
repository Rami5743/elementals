// Recovery proofs for Back Room: `node levels/back_room/recovery.mjs` from the kit folder. Each case
// plays a plausible mistake, recovers from it, and must still win with nobody dead. Exits non-zero if
// any case fails.
//
// Why nothing can be lost:
// - Every home (Air's inside Earth's included) has a hatch in its floor, down a straight shaft into
//   the crawl under the map, so anybody who went home too early, or into the wrong home, can come out
//   and be a carrier or a rider again. The shafts are six tiles above the crawl floor and nobody can
//   stand on anybody in a one-tile crawl, so the hatches are ways out, never ways in.
// - The keys are timed buttons that can be pressed again. A pair that misses the clock waits for it
//   to run out and presses again; a rider who steps off early lands back on the near side.
// - Water's pad keeps Fire's doorstep frozen for 30 s after she steps off it.
// - There are no objects, so nothing can be dropped, wedged or lost.
//
// 1. Fire home first, on Water's head (the plan the map suggests: water lies in front of his door).
//    Now nobody can carry Earth or Air into Earth's home. Fire drops out through his hatch, Water
//    walks back, and the intended order follows.
// 2. Fire carries Earth in and goes home over the ice before carrying Air. Air is left in the west
//    room with her door inside Earth's home. Fire drops out, comes back and carries her in.
// 3. Air rides Fire into Earth's home on the first press, so nobody carries Water over the mist. Air
//    drops out through Earth's hatch, carries Water, and is carried in again.
import fs from 'node:fs';
import { Director, IN_RIGHT, TILE, drop, go, interact, until, waitFlag } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';
import {
  throughWhenKeyRunsOut, downStairs, upStairs, westToEast,
  airCarriesWater, waterRidesAir, fireCarriesEarth, earthRidesFire, waterFreezes,
  fireCarriesAir, airRidesFire, earthCarriesAir, airRidesEarth, fireGoesHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const P = (c, e) => c.player(e);

/** Out of a home through its hatch at column `hatch`, along the crawl and up the west stairwell. */
function* outAndWest(c, hatch) {
  yield* go(c, hatch);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, 0, 200, 'the crawl');
  yield* upStairs(c, 19);
}
/** From the east room back down its stairwell and up into the west room. */
function* eastToWest(c) {
  yield* go(c, 30);
  yield* downStairs(c);
  yield* upStairs(c, 19);
}

const cases = {
  "Fire home first, on Water's head": {
    fire: function* (c) {
      yield* westToEast(c);
      yield* go(c, 31);
      yield* waitFlag(c, 'wAtKeyF');
      yield* climbAboard(c, 'water');
      c.flag('fOnW');
      yield* throughWhenKeyRunsOut(c, 'i_f');
      yield* go(c, 37);
      c.flag('fireHome1');
      yield* outAndWest(c, 37);                          // the recovery
      yield* go(c, 15);
      c.flag('fireBackWest');
      yield* until(c, () => P(c, 'water').y < 14 * TILE && P(c, 'water').x < 23 * TILE, 0, 2000, 'Water back west');
      yield* fireCarriesEarth(c);
      yield* fireCarriesAir(c);
      yield* fireGoesHome(c);
    },
    water: function* (c) {
      yield* until(c, () => P(c, 'fire').y < 14 * TILE && P(c, 'fire').x > 28 * TILE, 0, 900, 'Fire east');
      yield* westToEast(c);
      yield* go(c, 32);
      c.flag('wAtKeyF');
      yield* waitFlag(c, 'fOnW');
      yield* interact(c);
      yield* go(c, 34);                                  // Water is the wedge in her own water
      yield* throughWhenKeyRunsOut(c, 'i_f');
      yield* waitFlag(c, 'fireBackWest');
      yield* eastToWest(c);
      yield* go(c, 19);
      c.flag('waterW');
      yield* waterRidesAir(c);
      yield* waterFreezes(c);
    },
    earth: function* (c) { yield* earthRidesFire(c); yield* earthCarriesAir(c); },
    air: function* (c) {
      yield* until(c, () => c.tx >= 22.3, IN_RIGHT, 300, 'off the lid'); // off the stairwell lid, out of Fire's way up
      yield* waitFlag(c, 'waterW');
      yield* go(c, 21);
      yield* airCarriesWater(c);
      yield* airRidesFire(c);
      yield* airRidesEarth(c);
    },
  },

  'Fire goes home over the ice before carrying Air': {
    fire: function* (c) {
      yield* fireCarriesEarth(c);
      yield* until(c, () => P(c, 'water').x > 26.5 * TILE, 0, 900, 'Water on her pad');
      yield* fireGoesHome(c);                            // the mistake
      yield* outAndWest(c, 37);                          // the recovery
      yield* fireCarriesAir(c);
      yield* fireGoesHome(c);
    },
    water: function* (c) { yield* waterRidesAir(c); yield* waterFreezes(c); },
    earth: function* (c) { yield* earthRidesFire(c); yield* earthCarriesAir(c); },
    air: function* (c) { yield* airCarriesWater(c); yield* airRidesFire(c); yield* airRidesEarth(c); },
  },

  "Air rides into Earth's home first": {
    fire: function* (c) {
      yield* waitFlag(c, 'earthAside');
      yield* go(c, 16);
      c.flag('fireAtKey0');
      yield* waitFlag(c, 'airOnFire0');
      yield* interact(c);
      yield* go(c, 12);
      yield* throughWhenKeyRunsOut(c, 'i_e');
      yield* waitFlag(c, 'airIn0');
      yield* go(c, 15);
      yield* waitFlag(c, 'airBackWest');
      yield* fireCarriesEarth(c);
      yield* fireCarriesAir(c);
      yield* fireGoesHome(c);
    },
    water: function* (c) {
      yield* waitFlag(c, 'airBackWest');
      yield* waterRidesAir(c);
      yield* waterFreezes(c);
    },
    earth: function* (c) {
      yield* go(c, 22);                                  // out of Fire's way to the lava
      c.flag('earthAside');
      yield* waitFlag(c, 'airBackWest');
      yield* until(c, () => P(c, 'fire').x < 16.5 * TILE, 0, 600, 'Fire at the key');
      yield* go(c, 18);
      yield* earthRidesFire(c);
      yield* earthCarriesAir(c);
    },
    air: function* (c) {
      yield* waitFlag(c, 'fireAtKey0');
      yield* go(c, 17);
      yield* climbAboard(c, 'fire');
      c.flag('airOnFire0');
      yield* throughWhenKeyRunsOut(c, 'i_e');
      yield* go(c, 9);                                   // in Earth's home, and Earth is not
      c.flag('airIn0');
      yield* outAndWest(c, 8);                           // the recovery: down Earth's hatch
      yield* go(c, 21);
      c.flag('airBackWest');
      yield* airCarriesWater(c);
      yield* airRidesFire(c);
      yield* airRidesEarth(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const dir = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.includes(process.env.TRACE);
  const onTick = trace ? () => {
    const st = dir.state;
    if (st.tick % (+process.env.EVERY || 20) === 0) console.log(st.tick, st.players.map((p) => `${p.element[0]}(${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}${p.grounded ? 'g' : ''})`).join(' '));
  } : undefined;
  try { dir.run(scripts, { maxTicks: 20000, onTick }); } catch (e) { err = e.message; }
  if (!err && dir.state.phase !== 'won') err = `not won (phase ${dir.state.phase})`;
  if (!err && dir.state.players.some((p) => p.dead)) err = 'won, but somebody died';
  if (!err && dir.state.deaths) err = `won, but with ${dir.state.deaths} death(s)`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${dir.state.tick} (${(dir.state.tick / 60).toFixed(1)} s), nobody died`}`);
}
process.exit(failed ? 1 : 0);
