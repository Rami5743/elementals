// Snuffer: solution scripts (see docs/SOLUTIONS.md).
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait, waitFlag } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';

const gone = (c, id) => c.ent(id).s.gone === 1;
const open = (c, id) => c.ent(id).s.open >= 60;

/** Air jumps off the edge and glides, a rider or not, until she lands past tile `x`. */
export function* glideTo(c, x, dir = 1, max = 600) {
  for (let t = 0; t < max; t++) {
    const past = dir > 0 ? c.tx >= x : c.tx <= x;
    if (t > 4 && c.me.grounded === 1 && past) return;
    yield (past ? 0 : dir > 0 ? IN_RIGHT : IN_LEFT) | IN_JUMP;
  }
  throw new Error(`air could not glide to ${x} (at ${c.tx.toFixed(1)})`);
}

export const earth = function* (c) {
  yield* go(c, 24);                                      // over the bridge, onto the far heavy plate
  c.flag('earthAcross');
  yield* until(c, () => gone(c, 'pillar'), 0, 3000, 'the bridge to go out');
  yield* until(c, () => c.player('water').x > 25 * TILE && c.player('water').y > 17 * TILE, 0, 600, 'Water clear of the drop');
  yield* until(c, () => c.bottom === 19 * TILE, IN_LEFT, 300, 'the drop into the vault');
  yield* go(c, 18.5);                                    // the vault plate: Water's door
  yield* until(c, () => c.player('water').inDoor === 1, 0, 3000, 'Water home');
  yield* go(c, 24);
};

export const fire = function* (c) {
  yield* waitFlag(c, 'earthAcross');
  yield* go(c, 2);                                       // into the lava pocket, onto the plate
  yield* until(c, () => c.player('water').y > 15 * TILE, 0, 3000, 'Water through the window');
  yield* go(c, 14);
  yield* until(c, () => c.has('airAtEdge'), 0, 1200, 'Air at the edge');
  yield* climbOnto(c, 'air');
  c.flag('fireAboard');
  yield* rideAlong(c, 'air', () => c.has('airLanded'));
  yield* go(c, 31);
};

export const air = function* (c) {
  yield* until(c, () => gone(c, 'pillar'), 0, 3000, 'the bridge to go out');
  yield* until(c, () => c.player('water').y > 15 * TILE, 0, 3000, 'Water through the window');
  yield* go(c, 16);
  c.flag('airAtEdge');
  yield* waitFlag(c, 'fireAboard');
  yield* wait(c, 10);
  yield* glideTo(c, 23);
  c.flag('airLanded');
  yield* wait(c, 30);
  yield* go(c, 34);
};

export const water = function* (c) {
  yield* until(c, () => open(c, 'window'), 0, 3000, 'the window');
  yield* until(c, () => gone(c, 'pillar'), IN_RIGHT, 300, 'the flames to go out');
  yield* until(c, () => c.bottom === 19 * TILE, IN_RIGHT, 300, 'the drop into the vault');
  yield* go(c, 26);
  yield* until(c, () => open(c, 'nookdoor'), 0, 3000, 'her door');
  yield* go(c, 29);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [],
  }],
};
