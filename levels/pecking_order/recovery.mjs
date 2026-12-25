// Recovery proofs for Pecking Order: `node levels/pecking_order/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the shaft can be lost: a hatch, once open, stays open; anyone on top of a
// stalled tower can always step off onto the dry ledge on the left; whoever has stepped off drops
// back down the shaft once the lift has gone on; and the loop lift always comes back. A mistake
// costs a ride, never the level. Exits non-zero if any case fails.
//
// 1. The first tower is built the wrong way up, with Air on top and Fire at the bottom. Air and
//    Water step off onto the dry ledge under the first hatch, Fire opens it, and everyone drops
//    back. The second ride deals Water and Air off at their hatches with Fire riding on to melt the
//    ice, and a third ride takes Water and Air up.
// 2. Water steps off to the left, onto the dry ledge, instead of into her pocket. Air, on top now,
//    cannot open Water's hatch either and steps off after her. Everyone drops back; the second ride
//    is Fire, Air, Water from the bottom, and a third takes Water and Air up.
// 3. Fire, back at the bottom, waits in the notch under the lift's bottom stop. The lift comes down
//    onto him; he steps aside into the refuge beside the notch, waits for it to leave, and climbs
//    out. The others let that lift go and the second ride is the next one.
import fs from 'node:fs';
import { Director, go, jump, until, waitFlag, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import { climbOnto } from '../_lib.mjs';
import { awaitLift, board, centre, stepOffUnder, dropBack, rideHome, solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const BOTTOM = 20 * TILE, TOP = 4 * TILE;
const liftY = (c) => c.ent('lift').s.y;
const headAt = (c, row) => Math.abs(c.me.y - row * TILE) <= 2 && c.me.vy === 0;

/** Step off the top of the tower onto the dry ledge on the left (nothing opens there). */
function* stepOffLeft(c, row, deep, what) {
  yield* until(c, () => headAt(c, row), 0, 1500, `the tower to stop under the ${what}`);
  yield* until(c, () => c.tx <= deep && c.me.grounded === 1, IN_LEFT, 160, `onto the dry ledge under the ${what}`);
}
/** Drop back from the dry ledge on the left: step right into the shaft once the lift has gone. */
function* dropBackLeft(c, rest) {
  yield* until(c, () => liftY(c) < c.me.y, 0, 1500, 'the lift to go past');
  yield* until(c, () => c.tx >= 19.5 || !c.me.grounded, IN_RIGHT, 160, 'off the ledge');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'the bottom of the shaft');
  yield* jump(c, -1, { steerUntil: 17.5 });
  yield* go(c, rest);
}
/** Climb onto `under` once it has flagged `flag`, and centre over the shaft. */
function* climb(c, under, flag) {
  yield* waitFlag(c, flag);
  yield* go(c, 18);
  yield* climbOnto(c, under);
  yield* centre(c);
}
/** Wait at x for the lift to come to the bottom on a fresh pause (after it has been away). */
function* nextLift(c, x) {
  yield* until(c, () => liftY(c) !== BOTTOM, 0, 3000, 'the lift to leave');
  yield* awaitLift(c, x);
}

const cases = {
  'The first tower is built with Air on top': {
    fire: function* (c) {
      yield* awaitLift(c, 17);
      yield* board(c); c.flag('f1');
      yield* stepOffUnder(c, 15, 'first hatch');            // the last one on the tower opens it
      yield* dropBack(c, 13);
      yield* nextLift(c, 17);                               // second ride: Fire at the bottom
      yield* board(c); c.flag('f2');
      yield* rideHome(c, 36, 38);                           // the others are dealt off; he melts the ice
    },
    water: function* (c) {
      yield* awaitLift(c, 16);
      yield* climb(c, 'fire', 'f1'); c.flag('w1');
      yield* stepOffLeft(c, 15, 18.4, 'first hatch');       // not hers: onto the dry ledge
      yield* dropBackLeft(c, 15);
      yield* until(c, () => c.has('a2'), 0, 4000, 'Air on the second tower');
      yield* climb(c, 'air', 'a2');                         // second ride: Water on top
      yield* stepOffUnder(c, 12, 'middle hatch');
      yield* dropBack(c, 15);
      yield* nextLift(c, 17);                               // third ride
      yield* board(c); c.flag('w3');
      yield* rideHome(c, 34, 34);
    },
    air: function* (c) {
      yield* awaitLift(c, 15);
      yield* climb(c, 'water', 'w1');                       // the mistake: Air on top
      yield* stepOffLeft(c, 15, 17.6, 'first hatch');       // not hers either: deeper into the dry ledge
      yield* until(c, () => c.player('water').y > 17 * TILE || c.player('water').x < 17 * TILE, 0, 1500, 'Water to drop first');
      yield* dropBackLeft(c, 11);
      yield* climb(c, 'fire', 'f2'); c.flag('a2');          // second ride: Air in the middle
      yield* stepOffUnder(c, 9, 'top hatch');
      yield* dropBack(c, 11);
      yield* climb(c, 'water', 'w3');                       // third ride
      yield* rideHome(c, 32, 28);
    },
  },

  'Water steps off onto the dry ledge instead of into her pocket': {
    air: function* (c) {
      yield* awaitLift(c, 17);
      yield* board(c); c.flag('a1');
      yield* stepOffLeft(c, 12, 18.4, 'middle hatch');      // Water's hatch: Air cannot open it
      yield* dropBackLeft(c, 11);
      yield* until(c, () => c.has('f2'), 0, 4000, 'Fire on the second tower');
      yield* climb(c, 'fire', 'f2'); c.flag('a2');          // second ride: Air in the middle
      yield* stepOffUnder(c, 9, 'top hatch');
      yield* dropBack(c, 11);
      yield* nextLift(c, 17);                               // third ride: Air at the bottom
      yield* board(c); c.flag('a3');
      yield* rideHome(c, 32, 28);
    },
    water: function* (c) {
      yield* awaitLift(c, 16);
      yield* climb(c, 'air', 'a1'); c.flag('w1');
      yield* stepOffLeft(c, 12, 17.6, 'middle hatch');      // the mistake
      yield* until(c, () => c.player('air').y > 13 * TILE || c.player('air').x < 17 * TILE, 0, 1500, 'Air to drop first');
      yield* dropBackLeft(c, 15);
      yield* climb(c, 'air', 'a2');                         // second ride: Water on top
      yield* stepOffUnder(c, 12, 'middle hatch');
      yield* dropBack(c, 15);
      yield* climb(c, 'air', 'a3');                         // third ride
      yield* rideHome(c, 34, 34);
    },
    fire: function* (c) {
      yield* awaitLift(c, 15);
      yield* climb(c, 'water', 'w1');
      yield* stepOffUnder(c, 15, 'first hatch');
      yield* dropBack(c, 13);
      yield* nextLift(c, 17);                               // second ride: Fire at the bottom
      yield* board(c); c.flag('f2');
      yield* rideHome(c, 36, 38);
    },
  },

  'Fire waits in the notch as the lift comes down': {
    air: N.air,
    water: N.water,
    fire: function* (c) {
      yield* awaitLift(c, 15);
      yield* waitFlag(c, 'waterOn');
      yield* climb(c, 'water', 'waterOn');
      yield* stepOffUnder(c, 15, 'first hatch');
      yield* until(c, () => liftY(c) < c.me.y, 0, 1500, 'the lift to go past');
      yield* until(c, () => c.tx <= 19.5 || !c.me.grounded, IN_LEFT, 160, 'off the ledge');
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'the bottom of the shaft');
      // the mistake: he stays in the notch, and the lift comes down onto his head
      yield* until(c, () => liftY(c) > 17 * TILE, 0, 2000, 'the lift to come down');
      yield* until(c, () => c.tx >= 20.4, IN_RIGHT, 120, 'into the refuge');
      yield* until(c, () => liftY(c) === BOTTOM, 0, 600, 'the lift to reach the bottom');
      yield* until(c, () => liftY(c) < 18 * TILE, 0, 1200, 'the lift to leave again');
      yield* until(c, () => c.tx <= 19.5, IN_LEFT, 120, 'back into the notch');
      yield* jump(c, -1, { steerUntil: 17.5 });
      yield* go(c, 13);
      c.flag('fireBack');
      yield* until(c, () => c.has('airOn2'), 0, 4000, 'Air on the lift');
      yield* climb(c, 'air', 'airOn2');
      yield* rideHome(c, 36, 38);
    },
  },
};
// In case 3 Water and Air must not take the lift that came down onto Fire: they wait for him.
cases['Fire waits in the notch as the lift comes down'].water = function* (c) {
  yield* awaitLift(c, 16);
  yield* waitFlag(c, 'airOn');
  yield* climb(c, 'air', 'airOn'); c.flag('waterOn');
  yield* stepOffUnder(c, 12, 'middle hatch');
  yield* dropBack(c, 15);
  yield* until(c, () => c.has('fireBack'), 0, 4000, 'Fire out of the refuge');
  yield* nextLift(c, 17);
  yield* board(c); c.flag('waterOn2');
  yield* rideHome(c, 34, 34);
};
cases['Fire waits in the notch as the lift comes down'].air = function* (c) {
  yield* awaitLift(c, 17);
  yield* board(c); c.flag('airOn');
  yield* stepOffUnder(c, 9, 'top hatch');
  yield* dropBack(c, 11);
  yield* climb(c, 'water', 'waterOn2'); c.flag('airOn2');
  yield* rideHome(c, 32, 28);
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 30) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '),
      'lift', (e('lift').y / TILE).toFixed(2), 'h', e('h1').on, e('h2').on, e('h3').on, 'ice', e('ice').gone);
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
