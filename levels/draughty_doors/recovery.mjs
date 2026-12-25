// Recovery proofs for Draughty Doors: `node levels/draughty_doors/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. There is no liquid or sludge anywhere, so nobody can die; the only thing that could be
// lost is the crate, and two fence belts that run faster than anyone pushes keep it between them
// for good, so it can never be pushed into a corner nobody can get behind. Every machine runs both
// ways: the wind comes back when the crate goes back on its plate, and the lift follows Air's door.
// Exits non-zero if any case fails.
//
// 1. Water holds the wind plate herself and Air goes up alone: Air lands, the lift comes down, but
//    it stops under the hatch with Water aboard. Air steps back into her door to bring the lift
//    down again, walks off her doorstep into the still shaft and falls to the bay, and they start
//    over with the crate.
// 2. Both ride up on the crate's wind and Water goes home from the loft: Air cannot land. Water
//    leaves her door, drops down the hole and takes the crate off.
// 3. Water takes the crate off while Air is still out in the loft: the wind dies with Air nowhere
//    near her doorstep. Air drops down the hole, Water puts the crate back, Air rides up alone into
//    the wind over her door, and Water takes the crate off again.
// 4. Air waits in her door for the lift to bring Water up: it never leaves the bay until she
//    steps out of her door.
// 5. Water pushes the crate past the plate into the right-hand fence: the belt holds it there and
//    hands it back; she hops round it and pushes it back onto the plate from the right.
import fs from 'node:fs';
import { Director, go, jump, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import {
  solutions, PLATE, SHAFT, DOOR_A, SPARE_A, DROP, LIFT, liftAt, crateX, windOn, inBay, pushRight, pushLeft,
  waterCrateOn, waterRideUp, waterHatch, waterDrop, waterCrateOff, waterLiftHome,
  airCarry, airGem, airBackUp, airLand, airSendLift,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
/** Hop leftwards over the crate and make sure to end up on the floor to its left. */
function* hopLeftOverCrate(c) {
  yield* go(c, crateX(c) + 1.5);
  yield* jump(c, -1, { steerUntil: crateX(c) - 1.3 });
  yield* until(c, () => c.me.grounded === 1 && c.cx < crateX(c) * TILE - 4 && inBay(c), IN_LEFT, 120, 'the floor left of the crate');
}

const cases = {
  'Water holds the wind herself and Air goes up alone': {
    water: function* (c) {
      yield* jump(c, 1, { steerUntil: 12.6 });           // over the crate, leaving it be
      yield* go(c, PLATE);
      c.flag('r1_wind');
      yield* waitFlag(c, 'r1_pocket');
      yield* go(c, PLATE + 2);
      yield* until(c, () => liftAt(c, 19), 0, 1500, 'the lift to come down');
      yield* go(c, LIFT);
      c.flag('r1_aboard');
      yield* until(c, () => c.ent('lift').s.y < 12 * TILE, 0, 1500, 'the lift to rise');
      yield* wait(c, 120);                               // stuck under the hatch
      c.flag('r1_stuck');
      yield* until(c, () => liftAt(c, 19), 0, 1500, 'the lift to bring her back');
      yield* hopLeftOverCrate(c);                        // back round to the crate's left
      yield* N.water(c);
    },
    air: function* (c) {
      yield* waitFlag(c, 'r1_wind');
      yield* go(c, SHAFT, { noHop: true });
      yield* until(c, () => c.me.y < 4 * TILE, 0, 600, 'the top of the thermal');
      yield* until(c, () => c.cx < (SPARE_A + 0.6) * TILE, IN_LEFT, 300, 'into the doorstep pocket');
      c.flag('r1_pocket');
      yield* airLand(c);
      yield* waitFlag(c, 'r1_aboard');
      yield* go(c, SPARE_A);                             // the lift goes up, and stops under the hatch
      yield* waitFlag(c, 'r1_stuck');
      yield* go(c, DOOR_A);                              // bring it back down
      yield* until(c, () => liftAt(c, 19), 0, 1500, 'the lift back at the bottom');
      yield* until(c, () => c.cx > (SHAFT + 0.1) * TILE, IN_RIGHT, 120, 'out over the still shaft');
      yield* until(c, () => inBay(c), 0, 300, 'down the shaft to the bay');
      yield* N.air(c);
    },
  },

  'Both ride up on the crate\'s wind and Water goes home from the loft': {
    water: function* (c) {
      yield* waterCrateOn(c);
      yield* waterRideUp(c);
      yield* waterHatch(c);
      yield* go(c, 29);                                  // her door: but Air cannot land
      yield* wait(c, 180);
      yield* waterDrop(c);
      yield* waitFlag(c, 'air_in_pocket');
      yield* waterCrateOff(c);
      yield* waterLiftHome(c);
    },
    air: N.air,
  },

  'Water takes the crate off while Air is still out in the loft': {
    water: function* (c) {
      yield* waterCrateOn(c);
      yield* waterRideUp(c);
      yield* waterHatch(c);
      yield* waterDrop(c);
      yield* waitFlag(c, 'r3_gem');
      yield* waterCrateOff(c);                           // too early
      yield* waitFlag(c, 'r3_down');
      yield* hopLeftOverCrate(c);                        // round to the crate's left
      yield* pushRight(c, PLATE + 0.06);                 // the wind again
      yield* until(c, () => windOn(c), 0, 60, 'the wind');
      yield* jump(c, 1, { steerUntil: PLATE + 2 });
      c.flag('r3_wind');
      yield* waitFlag(c, 'r3_pocket');
      yield* waterCrateOff(c);
      yield* waterLiftHome(c);
    },
    air: function* (c) {
      yield* airCarry(c);
      yield* airGem(c);
      c.flag('r3_gem');
      yield* until(c, () => !windOn(c), 0, 1200, 'the wind to stop');
      yield* go(c, DROP);                                // nowhere to land at home: down the hole
      yield* until(c, () => inBay(c), 0, 300, 'the bay');
      c.flag('r3_down');
      yield* waitFlag(c, 'r3_wind');
      yield* go(c, SHAFT, { noHop: true });
      yield* until(c, () => c.me.y < 4 * TILE, 0, 600, 'the top of the thermal');
      yield* until(c, () => c.cx < (SPARE_A + 0.6) * TILE, IN_LEFT, 300, 'into the doorstep pocket');
      c.flag('r3_pocket');
      yield* airLand(c);
      yield* airSendLift(c);
    },
  },

  'Air waits in her door for the lift to bring Water up': {
    water: N.water,
    air: function* (c) {
      yield* airCarry(c);
      yield* airGem(c);
      yield* airBackUp(c);
      yield* airLand(c);
      yield* waitFlag(c, 'aboard');
      yield* wait(c, 360);                               // nothing happens while she stays home
      if (c.ent('lift').s.y < 18 * TILE) throw new Error('the lift left while Air was home');
      yield* airSendLift(c);
    },
  },

  'Water pushes the crate past the plate into the fence': {
    water: function* (c) {
      yield* until(c, () => crateX(c) >= 16.8 || c.me.vx === 0 && crateX(c) > 16, IN_RIGHT, 600, 'the crate into the fence');
      yield* wait(c, 60, IN_RIGHT);                      // the belt will not let it go further
      if (crateX(c) > 18.5) throw new Error('the crate got past the fence');
      yield* go(c, crateX(c) - 1.2);
      yield* jump(c, 1, { steerUntil: crateX(c) + 2.4 }); // round it, past the fence belt
      yield* until(c, () => c.me.grounded === 1 && inBay(c) && c.cx > (crateX(c) + 1) * TILE, IN_RIGHT, 120, 'the floor right of the crate');
      yield* pushLeft(c, PLATE + 0.06);                  // back onto the plate from the right
      yield* until(c, () => windOn(c), 0, 60, 'the wind');
      yield* waterRideUp(c);
      yield* waterHatch(c);
      yield* waterDrop(c);
      yield* waitFlag(c, 'air_in_pocket');
      yield* waterCrateOff(c);
      yield* waterLiftHome(c);
    },
    air: N.air,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['water', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 30) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '),
      'wind', e('thermal').on, 'lift', (e('lift').y / TILE).toFixed(1), 'hatch', e('hatch').open, 'crate', (e('crate').x / TILE).toFixed(1), [...d.flags].join(','));
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
