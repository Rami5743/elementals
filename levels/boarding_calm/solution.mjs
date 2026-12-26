import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { go, until, wait, waitFlag } from '../../kit.mjs';

const T = TILE;
const HOLE = 30;      // the hole at the end of the stone's slot
const SLUDGE = 33;    // the sludge under the loft gate

/** Down off the boarding ledge into the shaft foot, then up onto the calm ledge (row 17, one-tile roof). */
function* crossShaft(c) {
  yield* until(c, () => c.tx >= 20.3 && c.me.grounded === 1 && c.bottom === 19 * T, IN_RIGHT, 300, 'down into the shaft foot');
  for (let t = 0; t < 120; t++) {
    yield IN_RIGHT | (t < 12 ? IN_JUMP : 0);
    if (t > 5 && c.me.grounded === 1 && c.bottom === 18 * T && c.tx >= 22.2) break;
  }
  yield* go(c, 22);
}

/** Hop over the one-tile gap or sludge at `gx` in direction `dir`, then walk on to `toX`. */
function* hopOver(c, gx, toX, dir = 1, takeoff = gx - 0.9) {
  yield* go(c, gx - 2 * dir);
  const bits = dir > 0 ? IN_RIGHT : IN_LEFT;
  let at = -1;
  for (let t = 0; t < 120; t++) {
    if (at < 0 && (dir > 0 ? c.tx >= takeoff : c.tx <= gx + 1.9)) at = t;
    yield bits | (at >= 0 && t - at < 7 ? IN_JUMP : 0);
    if (at >= 0 && t - at > 5 && c.me.grounded === 1) break;
  }
  if (dir > 0 ? c.tx < gx + 0.9 : c.tx > gx + 0.1) throw new Error(`${c.me.element} fell short of x=${gx} (${c.tx.toFixed(2)})`);
  yield* go(c, toX);
}

/** Air: ride the wind to the top and step out on side `dir` (-1 the pad nook, +1 the loft). */
function* rideUp(c, what, dir) {
  yield* until(c, () => c.me.y < 3 * T, 0, 900, what);
  yield* until(c, () => c.me.grounded === 1 && (dir > 0 ? c.tx >= 21.9 : c.tx <= 20.1), dir > 0 ? IN_RIGHT : IN_LEFT, 300, 'out of the wind');
  yield* go(c, dir > 0 ? 22 : 19, { tol: 2 });
}

/** Air: step back into the wind, keep to the middle of the shaft until it is stilled, and drop to its foot. */
function* hoverThenDrop(c) {
  for (let t = 0; !(c.me.grounded === 1 && c.bottom === 19 * T); t++) {
    const d = c.cx - 21.5 * T;          // over the right-hand tile, beside the calm ledge
    yield d > 2 ? IN_LEFT : d < -2 ? IN_RIGHT : 0;
    if (t > 5000) throw new Error('air never came down the shaft');
  }
}

/** Earth, on the calm plate with Air in the shaft foot: step off onto Air's head and ride up. */
function* boardFromTheCalm(c) {
  yield* until(c, () => c.player('air').y > 18 * T && c.player('air').vy === 0, 0, 900, 'Air to land below');
  const airCx = () => c.player('air').x + 10;
  for (let t = 0; c.bottom >= 3 * T; t++) {
    const d = c.cx - airCx();
    yield d > 2 ? IN_LEFT : d < -2 ? IN_RIGHT : 0;
    if (t > 900) throw new Error(`earth never rode up (at ${c.tx.toFixed(2)}, ${(c.bottom / T).toFixed(2)})`);
  }
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. still the wind so Water can board Air; stepping off the calm launches them
  yield* go(c, 19);
  yield* crossShaft(c);
  c.flag('calm1');
  yield* waitFlag(c, 'aboard');
  yield* go(c, 23);
  // 2. once the pool is ice: back onto the calm, call Air down, board her from the plate
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 2000, 'the pool to freeze');
  yield* go(c, 22);
  c.flag('calm2');
  yield* boardFromTheCalm(c);
  yield* waitFlag(c, 'air_out2');
  // 3. the stone along the slot, over the ice and down the hole; follow it down
  yield* until(c, () => c.tx >= 23.4, IN_RIGHT, 200, 'off Air');
  yield* until(c, () => c.ent('stone').s.y > 6 * T, IN_RIGHT, 900, 'the stone down the hole');
  yield* go(c, 29);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 16 * T, IN_RIGHT, 300, 'down the hole after it');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T && c.tx < 29.6, IN_LEFT, 200, 'off the stone');
  // 4. the stone onto the key plate: it opens the corridor door and the loft gate
  yield* until(c, () => c.ent('key').s.on === 1, IN_RIGHT, 600, 'the stone onto the key plate');
  yield* until(c, () => c.ent('hatch').s.open >= 30, 0, 200, 'the corridor door');
  yield* go(c, 22);
  c.flag('calm3');
  yield* boardFromTheCalm(c);
  yield* waitFlag(c, 'air_out3');
  yield* until(c, () => c.tx >= 23.4, IN_RIGHT, 200, 'off Air');
  yield* hopOver(c, HOLE, 31, 1, 29.5);
  yield* hopOver(c, SLUDGE, 37);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'calm1');
  yield* go(c, 19);
  yield* until(c, () => c.tx >= 19.9 && c.me.grounded === 1, IN_RIGHT, 200, 'into the shaft foot');
  yield* go(c, 20, { tol: 2 });
  c.flag('air_in1');
  yield* rideUp(c, 'the ride with Water', -1);
  yield* until(c, () => c.player('water').x < 19 * T, 0, 200, 'Water to step off');
  yield* hoverThenDrop(c);
  yield* rideUp(c, 'the ride with Earth', 1);
  c.flag('air_out2');
  yield* until(c, () => c.player('earth').x > 23 * T, 0, 200, 'Earth to step off');
  yield* hoverThenDrop(c);
  yield* rideUp(c, 'the last ride', 1);
  c.flag('air_out3');
  yield* until(c, () => c.player('earth').x > 24 * T, 0, 300, 'Earth to step off');
  yield* go(c, 28);
  yield* hopOver(c, HOLE, 31, 1, 29.5);
  yield* hopOver(c, SLUDGE, 35);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'air_in1');
  yield* go(c, 18);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === c.player('air').y, IN_RIGHT, 200, 'onto Air');
  yield* wait(c, 5);
  c.flag('aboard');
  yield* until(c, () => c.bottom < 4 * T, 0, 900, 'the ride up');
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 5 * T && c.tx < 19.5, IN_LEFT, 300, 'off Air onto the pad');
  yield* go(c, 18);                                  // the freeze pad: the pool in the slot is ice for good
  yield* until(c, () => c.ent('gate').s.open >= 120 && c.player('air').x > 24 * T, 0, 5000, 'the loft gate');
  // over the top of the shaft, along the slot, over the hole and the sludge
  yield* go(c, 18);
  let at = -1;
  for (let t = 0; t < 150; t++) {
    if (at < 0 && c.tx >= 19.3) at = t;
    yield IN_RIGHT | (at >= 0 && t - at < 14 ? IN_JUMP : 0);
    if (at >= 0 && t - at > 5 && c.me.grounded === 1) break;
  }
  if (c.tx < 21.9) throw new Error(`water fell into the shaft (${c.tx.toFixed(2)})`);
  yield* go(c, 28);
  yield* hopOver(c, HOLE, 31, 1, 29.5);
  yield* hopOver(c, SLUDGE, 36);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['water', 'earth', 'air'], scripts: { water, earth, air } }],
  roles: { 'water,earth,air': { air: 'The only lift.', water: 'Freezes the pool.', earth: 'Keeps the calm.' } },
};
