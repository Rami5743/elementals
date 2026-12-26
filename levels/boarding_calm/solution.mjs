import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { go, until, wait, waitFlag } from '../../kit.mjs';

const T = TILE;
const onCalm = (c) => c.ent('calm').s.on === 1;

/** Up out of the one-tile-deep shaft foot onto the ledge at `x` (row 17, under a one-tile roof). */

/** Walk right off the shaft foot and up onto the ledge on the other side. */
function* crossShaft(c, toX) {
  // drop into the shaft foot
  yield* until(c, () => c.tx >= 20.3 && c.me.grounded === 1 && c.bottom === 19 * T, IN_RIGHT, 300, 'down into the shaft foot');
  // hop up onto the ledge (row 17 slot)
  for (let t = 0; t < 120; t++) {
    yield IN_RIGHT | (t < 12 ? IN_JUMP : 0);
    if (t > 5 && c.me.grounded === 1 && c.bottom === 18 * T && c.tx >= 21.2) break;
  }
  yield* go(c, toX);
}

/** Hop right over the one tile of sludge under the loft gate (x=28). */
function* overSludge(c, toX) {
  yield* go(c, 26);
  let jumped = false;
  for (let t = 0; t < 120; t++) {
    const j = !jumped && c.tx >= 27.1;
    if (j) jumped = t;
    yield IN_RIGHT | (jumped !== false && t - jumped < 7 ? IN_JUMP : 0);
    if (jumped !== false && t - jumped > 5 && c.me.grounded === 1) break;
  }
  if (c.tx < 28.9) throw new Error(`${c.me.element} fell short of the sludge (${c.tx.toFixed(2)})`);
  yield* go(c, toX);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 19);
  yield* crossShaft(c, 21);                          // onto the calm plate: the wind stops
  c.flag('calm');
  yield* waitFlag(c, 'aboard');
  yield* go(c, 22);                                  // step off: the wind carries Air and Water up
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 2000, 'the pool to freeze');
  yield* until(c, () => c.tx >= 29.4, IN_RIGHT, 1500, 'the stone onto the key plate');
  yield* go(c, 21);                                  // back onto the calm: Air comes down
  c.flag('calm2');
  yield* until(c, () => c.player('air').y > 18 * T && c.player('air').vy === 0, 0, 900, 'Air to land below');
  yield* go(c, 20);                                  // step off the plate onto Air's head
  yield* until(c, () => c.bottom < 5 * T, 0, 900, 'the ride up');
  yield* waitFlag(c, 'air_off');
  yield* until(c, () => c.tx >= 22.5, IN_RIGHT, 300, 'off Air');
  yield* overSludge(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'calm');
  yield* go(c, 19);
  yield* until(c, () => c.tx >= 19.9 && c.me.grounded === 1, IN_RIGHT, 200, 'into the shaft foot');
  yield* go(c, 20, { tol: 2 });
  c.flag('air_in');
  yield* until(c, () => c.me.y < 4 * T, 0, 900, 'the first ride');
  yield* until(c, () => c.me.grounded === 1 && c.tx >= 21.6, IN_RIGHT, 300, 'onto the loft');
  yield* go(c, 22);
  c.flag('air_landed');
  yield* waitFlag(c, 'water_off');
  yield* go(c, 21);
  yield* waitFlag(c, 'calm2');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_LEFT, 600, 'down the stilled shaft');
  yield* go(c, 20, { tol: 2 });
  yield* until(c, () => c.me.y < 4 * T, 0, 900, 'the second ride');
  yield* until(c, () => c.me.grounded === 1 && c.tx >= 21.6, IN_RIGHT, 300, 'onto the loft with Earth');
  yield* go(c, 22);
  c.flag('air_off');
  yield* wait(c, 40);
  yield* overSludge(c, 33);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'air_in');
  yield* go(c, 19);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === c.player('air').y, IN_RIGHT, 200, 'onto Air');
  yield* wait(c, 5);
  c.flag('aboard');
  yield* waitFlag(c, 'air_landed');
  yield* go(c, 23);                                  // the freeze pad
  c.flag('water_off');
  yield* until(c, () => c.ent('gate').s.open >= 90, 0, 3000, 'the loft gate');
  yield* overSludge(c, 35);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['water', 'earth', 'air'], scripts: { water, earth, air } }],
  roles: { 'water,earth,air': { air: 'The only lift.', water: 'Freezes the pool.', earth: 'Keeps the calm.' } },
};
