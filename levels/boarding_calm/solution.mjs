import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { go, until, wait, waitFlag } from '../../kit.mjs';

const T = TILE;
const HOLE = 25;      // the hole in the loft floor the stone goes down
const SLUDGE = 30;    // the sludge under the loft gate

/** Down off the boarding ledge into the shaft foot, then up onto the calm ledge (row 17, one-tile roof). */
function* crossShaft(c) {
  yield* until(c, () => c.tx >= 20.3 && c.me.grounded === 1 && c.bottom === 19 * T, IN_RIGHT, 300, 'down into the shaft foot');
  for (let t = 0; t < 120; t++) {
    yield IN_RIGHT | (t < 12 ? IN_JUMP : 0);
    if (t > 5 && c.me.grounded === 1 && c.bottom === 18 * T && c.tx >= 21.2) break;
  }
  yield* go(c, 21);
}

/** Hop right over the one-tile gap or sludge at `gx`, then walk on to `toX`. */
function* hopOver(c, gx, toX) {
  yield* go(c, gx - 2);
  let at = -1;
  for (let t = 0; t < 120; t++) {
    if (at < 0 && c.tx >= gx - 0.9) at = t;
    yield IN_RIGHT | (at >= 0 && t - at < 7 ? IN_JUMP : 0);
    if (at >= 0 && t - at > 5 && c.me.grounded === 1) break;
  }
  if (c.tx < gx + 0.9) throw new Error(`${c.me.element} fell short of x=${gx} (${c.tx.toFixed(2)})`);
  yield* go(c, toX);
}

/** Air: ride the wind to the top and step out onto the loft at x=21. */
function* rideUp(c, what) {
  yield* until(c, () => c.me.y < 4 * T, 0, 900, what);
  yield* until(c, () => c.me.grounded === 1 && c.tx >= 20.9, IN_RIGHT, 300, 'onto the loft');
  yield* go(c, 21, { tol: 2 });
}

/** Air: wait for the calm and drop down the stilled shaft into its foot. */
function* comeDown(c) {
  yield* until(c, () => c.ent('calm').s.on === 1, 0, 3000, 'the calm');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_LEFT, 600, 'down the stilled shaft');
  yield* go(c, 20, { tol: 2 });
}

/** Earth, on the calm plate with Air in the shaft foot: step off onto Air's head. */
function* boardFromTheCalm(c) {
  yield* until(c, () => c.player('air').y > 18 * T && c.player('air').vy === 0, 0, 900, 'Air to land below');
  const airCx = () => c.player('air').x + 10;
  for (let t = 0; c.bottom >= 5 * T; t++) {
    const d = c.cx - airCx();
    yield d > 2 ? IN_LEFT : d < -2 ? IN_RIGHT : 0;
    if (t > 900) throw new Error(`earth never rode up (at ${c.tx.toFixed(2)}, ${(c.bottom / T).toFixed(2)})`);
  }
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. still the wind, board Air from the calm, ride up
  yield* go(c, 19);
  yield* crossShaft(c);
  c.flag('calm1');
  yield* boardFromTheCalm(c);
  yield* waitFlag(c, 'air_up1');
  // 2. push the stone down the hole into the corridor, and fall back down the wind
  yield* until(c, () => c.tx >= 22.5, IN_RIGHT, 200, 'off Air');
  yield* until(c, () => c.ent('stone').s.y > 6 * T, IN_RIGHT, 300, 'the stone down the hole');
  yield* go(c, 21);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_LEFT, 600, 'down through the wind');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T, IN_RIGHT | IN_JUMP, 60, 'up onto the calm');
  yield* go(c, 21);
  c.flag('calm2');                                   // Air comes down; Water boards
  yield* waitFlag(c, 'aboard');
  yield* go(c, 22);                                  // stepping off the calm is the launch
  // 3. the stone over the frozen pool onto the key plate
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 2000, 'the pool to freeze');
  yield* until(c, () => c.tx >= 31.4, IN_RIGHT, 1500, 'the stone onto the key plate');
  // 4. back onto the calm, call Air down, board her and ride up
  yield* go(c, 21);
  c.flag('calm3');
  yield* boardFromTheCalm(c);
  yield* waitFlag(c, 'air_up3');
  yield* until(c, () => c.tx >= 22.5, IN_RIGHT, 200, 'off Air');
  yield* hopOver(c, HOLE, 27);
  yield* hopOver(c, SLUDGE, 37);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'calm1');
  yield* go(c, 19);
  yield* until(c, () => c.tx >= 19.9 && c.me.grounded === 1, IN_RIGHT, 200, 'into the shaft foot');
  yield* go(c, 20, { tol: 2 });
  yield* rideUp(c, 'the ride with Earth');
  c.flag('air_up1');
  yield* waitFlag(c, 'calm2');
  yield* comeDown(c);
  c.flag('air_in2');
  yield* rideUp(c, 'the ride with Water');
  c.flag('air_up2');
  yield* waitFlag(c, 'water_off');
  yield* waitFlag(c, 'calm3');
  yield* comeDown(c);
  yield* rideUp(c, 'the ride with Earth again');
  c.flag('air_up3');
  yield* until(c, () => c.player('earth').x > 23 * T, 0, 300, 'Earth to step off');
  yield* hopOver(c, HOLE, 27);
  yield* hopOver(c, SLUDGE, 33);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'calm2');
  yield* go(c, 18);
  yield* waitFlag(c, 'air_in2');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === c.player('air').y, IN_RIGHT, 200, 'onto Air');
  yield* wait(c, 5);
  c.flag('aboard');
  yield* waitFlag(c, 'air_up2');
  yield* go(c, 22);                                  // the freeze pad
  c.flag('water_off');
  yield* until(c, () => c.ent('gate').s.open >= 120, 0, 3000, 'the loft gate');
  yield* hopOver(c, HOLE, 27);
  yield* hopOver(c, SLUDGE, 35);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['water', 'earth', 'air'], scripts: { water, earth, air } }],
  roles: { 'water,earth,air': { air: 'The only lift.', water: 'Freezes the pool.', earth: 'Keeps the calm.' } },
};
