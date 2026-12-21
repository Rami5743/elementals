// Recovery proofs for Standing Water: `node levels/standing_water/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, recovers the way a player would, and must still win with nobody
// dying. Exits non-zero if any fails.
//
// 1. The Sent Up plan: Fire puts the crate on the bridge and Water climbs out so that it sinks.
//    It reaches the bottom of the shaft, where there is no water. Water drops back into her
//    channel, the bridge rises with the crate, and Fire pushes it on along the start bank into
//    the drop.
// 2. Water climbs out as soon as Fire is in the far hall: the bridge sinks and the gate shuts on
//    him. She drops back into the water and the gate opens again.
// 3. Fire walks into the crate from the near side and pushes it out of the canal onto the belt.
//    The belt carries it back to the canal and he hops round it.
// 4. Water waits right under the drop and the crate lands on her head. She walks under the low
//    roof in the channel, which scrapes it off into the water.
// 5. Fire walks off the start bank into the open shaft before Water is in the water. He lands on
//    the lowered bridge and climbs out onto the ledge and up through the grating.
// 6. Fire gets off the seat before Water is home: her door shuts. He sits down again.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, go, until, waitFlag, jump } from '../../kit.mjs';
import {
  ent, liftAt, gateOpen, crate,
  waterDropsIn, waterClimbsOut, waterGoesHome,
  fireFetches, fireBringsItHome, fireSitsThenHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const waterUp = (c) => c.player('water').y + 30 === 14 * TILE;

/** Water's ordinary run, from the moment the crate is in. */
function* waterRest(c) {
  yield* waitFlag(c, 'crate-in');
  yield* waterClimbsOut(c);
  yield* waterGoesHome(c);
}
const normalWater = function* (c) {
  yield* waterDropsIn(c);
  yield* waterRest(c);
};

// 1 -------------------------------------------------------------------------------------------
const fireTriesTheLift = function* (c) {
  yield* fireFetches(c);
  yield* until(c, () => crate(c).x <= 10 * TILE + 8, IN_LEFT, 1500, 'the crate to reach the bridge');
  yield* jump(c, -1, { steerUntil: 7.5 }); // over the crate onto the start bank
  c.flag('crate-aboard');
  yield* until(c, () => liftAt(c, 17), 0, 900, 'the bridge to sink with the crate');
  c.flag('crate-at-bottom');
  yield* until(c, () => liftAt(c, 14), 0, 900, 'the bridge to come back up');
  yield* go(c, 9, { noHop: true }); // onto the bridge, beside the crate
  yield* jump(c, 1, { steerUntil: 11.5 }); // over the crate again, to its far side
  if (c.tx < 10.9 || c.bottom !== 14 * TILE) throw new Error(`Fire did not get round the crate (at ${c.tx.toFixed(2)})`);
  yield* fireBringsItHome(c);
  yield* fireSitsThenHome(c);
};
const waterLetsTheBridgeDown = function* (c) {
  yield* waterDropsIn(c);
  yield* waitFlag(c, 'crate-aboard');
  yield* waterClimbsOut(c);
  yield* waitFlag(c, 'crate-at-bottom');
  yield* waterDropsIn(c); // back into the water: the bridge rises with the crate
  yield* waterRest(c);
};

// 2 -------------------------------------------------------------------------------------------
const waterLeavesEarly = function* (c) {
  yield* waterDropsIn(c);
  yield* until(c, () => c.player('fire').x > 19 * TILE, 0, 1200, 'Fire to be through the gate');
  yield* waterClimbsOut(c);
  yield* until(c, () => ent(c, 'gate').open === 0 && liftAt(c, 17), 0, 600, 'the gate to shut and the bridge to sink');
  c.flag('shut-in');
  yield* waterDropsIn(c);
  yield* waterRest(c);
};
const fireShutIn = function* (c) {
  yield* fireFetches(c);
  yield* waitFlag(c, 'shut-in');
  yield* until(c, () => gateOpen(c), 0, 900, 'the gate to open again');
  yield* fireBringsItHome(c);
  yield* fireSitsThenHome(c);
};

// 3 -------------------------------------------------------------------------------------------
const firePushesItAway = function* (c) {
  yield* until(c, () => liftAt(c, 14) && gateOpen(c), 0, 1200, 'Water to hold the bridge up');
  yield* go(c, 27, { noHop: true });
  yield* until(c, () => crate(c).x >= 30 * TILE, IN_RIGHT, 300, 'the crate to reach the belt'); // the wrong way
  yield* until(c, () => c.tx < 28.6, IN_LEFT, 120, 'Fire to step back');
  yield* until(c, () => crate(c).x < 29.6 * TILE, 0, 600, 'the belt to bring it back');
  for (let t = 0; t < 30; t++) yield 0;
  yield* go(c, 27, { noHop: true });
  yield* jump(c, 1, { steerUntil: 30.6 }); // round it, onto the belt
  if (c.tx < crate(c).x / TILE + 1) throw new Error('Fire did not get round the crate');
  yield* fireBringsItHome(c);
  yield* fireSitsThenHome(c);
};

// 4 -------------------------------------------------------------------------------------------
const waterUnderTheDrop = function* (c) {
  yield* go(c, 3, { noHop: true, tol: 2 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, 0, 200, 'Water to drop into the water');
  yield* go(c, 3, { noHop: true, tol: 2 }); // and stays right under the drop
  yield* until(c, () => crate(c).y > 15 * TILE && crate(c).y < 17 * TILE - 8 && Math.abs(crate(c).x - c.me.x) < 16, 0, 2500, 'the crate to land on her head');
  for (let t = 0; t < 20; t++) yield 0;
  yield* go(c, 6, { noHop: true }); // under the low roof: it scrapes the crate off
  yield* until(c, () => crate(c).y >= 17 * TILE, 0, 120, 'the crate to fall into the water');
  if (ent(c, 'well').on !== 1) throw new Error('the plate is not held');
  yield* waterClimbsOut(c);
  yield* waterGoesHome(c);
};

// 5 -------------------------------------------------------------------------------------------
const fireFallsIn = function* (c) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 17 * TILE, IN_RIGHT, 300, 'Fire to fall onto the lowered bridge');
  yield* go(c, 8.4, { noHop: true });
  yield* jump(c, -1, { steerUntil: 7.5 }); // onto the ledge
  if (c.bottom !== 16 * TILE) throw new Error(`Fire missed the ledge (feet ${c.bottom / TILE})`);
  yield* go(c, 7, { noHop: true, tol: 3 });
  yield* jump(c, 0); // up through the grating
  if (c.bottom !== 14 * TILE) throw new Error('Fire did not climb out');
  yield* go(c, 6, { noHop: true });
  c.flag('fire-out');
  yield* fireFetches(c);
  yield* fireBringsItHome(c);
  yield* fireSitsThenHome(c);
};
const waterWaitsForFire = function* (c) {
  yield* waitFlag(c, 'fire-out');
  yield* waterDropsIn(c);
  yield* waterRest(c);
};

// 6 -------------------------------------------------------------------------------------------
const fireGetsUpTooSoon = function* (c) {
  yield* fireFetches(c);
  yield* fireBringsItHome(c);
  yield* go(c, 28, { noHop: true, tol: 3 });
  yield* until(c, () => c.player('water').y + 30 === 12 * TILE, 0, 2000, 'Water to reach the loft');
  yield* go(c, 27, { noHop: true }); // off the seat: her door shuts
  yield* until(c, () => ent(c, 'home').open === 0, 0, 120, 'her door to shut');
  for (let t = 0; t < 60; t++) yield 0;
  yield* fireSitsThenHome(c);
};

const traps = {
  'The crate rides the lowered bridge down, and has to come back up': { fire: fireTriesTheLift, water: waterLetsTheBridgeDown },
  'Water climbs out while Fire is in the far hall': { fire: fireShutIn, water: waterLeavesEarly },
  'Fire pushes the crate out of the canal the wrong way': { fire: firePushesItAway, water: normalWater },
  'The crate lands on Water\'s head': { fire: function* (c) { yield* fireFetches(c); yield* fireBringsItHome(c); yield* fireSitsThenHome(c); }, water: waterUnderTheDrop },
  'Fire walks off the start bank into the open shaft': { fire: fireFallsIn, water: waterWaitsForFire },
  'Fire gets off the seat before Water is home': { fire: fireGetsUpTooSoon, water: normalWater },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water']);
  let err = null;
  try { d.run(scripts, { maxTicks: 15000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
