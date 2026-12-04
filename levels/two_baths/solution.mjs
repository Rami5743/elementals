// Two Baths: Water goes down to her bath first; Fire and the crate together are the only load that
// lifts her out again, and that same ride is how the crate reaches the plate in the lava bath.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const rope = (c) => c.ent('rope').s;

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 32);
  // drop into the right-hand shaft: the pan is waiting at the bottom of the water bath
  yield* until(c, () => c.tx >= 33 && c.me.grounded === 1 && c.bottom > 14 * TILE, IN_RIGHT, 300, 'the drop onto the pan');
  yield* go(c, 37); // wade out for the gem
  yield* go(c, 33); // back onto the pan
  c.flag('water-aboard');
  // Fire and the crate outweigh her and the ballast: ride up, and step off at the top at once
  yield* until(c, () => c.bottom <= 9 * TILE + 1 && c.me.grounded === 1, 0, 900, 'the ride up');
  yield* go(c, 35);
  c.flag('water-off');
  yield* until(c, () => c.ent('gate').s.open >= 120, 0, 1500, 'the gate');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // push the crate onto the left pan (the hall wall stops it there)
  yield* go(c, 12);
  yield* until(c, () => c.ent('crate').s.x <= 7 * TILE + 2, IN_LEFT, 600, 'the crate to the shaft');
  yield* waitFlag(c, 'water-aboard');
  yield* until(c, () => c.ent('crate').s.x <= 6 * TILE + 2, IN_LEFT, 600, 'the crate onto the pan');
  yield* go(c, 8);
  // climb onto the crate on the pan
  yield* jump(c, -1, { steerUntil: 6.5 });
  yield* until(c, () => c.tx < 6.6, IN_LEFT, 120, 'onto the crate');
  yield* until(c, () => rope(c).d >= 6 * TILE - 1 || c.bottom >= 14 * TILE - 2, 0, 900, 'the ride down');
  yield* waitFlag(c, 'water-off');
  yield* until(c, () => c.bottom >= 14 * TILE - 2, 0, 300, 'the pan to settle');
  // step off into the lava to the left, then shove the crate right, onto the plate
  yield* until(c, () => c.tx <= 5.2 && c.me.grounded === 1, IN_LEFT, 200, 'into the lava');
  yield* until(c, () => c.ent('crate').s.x >= 8 * TILE - 2, IN_RIGHT, 600, 'the crate onto the plate');
  yield* wait(c, 10);
  yield* jump(c, 1, { steerUntil: 11 });
  yield* go(c, 11);
  yield* go(c, 14);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water'], scripts: { fire, water }, shortcuts: [] }],
  roles: {
    'fire,water': {
      fire: 'Loads the crate and rides it down as the counterweight that lifts Water, then floats it onto the plate in his bath.',
      water: 'Goes down to her bath first, and comes up only on the ride Fire and the crate pay for.',
    },
  },
};
