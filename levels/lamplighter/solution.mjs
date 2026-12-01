// Lamplighter: one freeze pad, hung in Water's drop shaft, freezes two lakes of short pools whose
// thaw times step along the lake, so the ice goes out like a fuse and each lake can be crossed only
// in the direction it burns. See NOTES.md.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, run, leap, until, wait } from '../../kit.mjs';

const frozen = (c, id) => c.ent(id).s.on === 1;

/** Climb onto a one-way ledge: jump from where you stand and steer to tile x, then wait to land on it. */
function* hopTo(c, x, row) {
  yield* leap(c, x);
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - row * TILE) < 2, 0, 120, `land on row ${row} at ${x}`);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // first drop: wait until Fire is on the west shore, then fall through the pad
  yield* go(c, 10);
  yield* until(c, () => c.has('fire-ready-low'), 0, 2000, 'Fire at the west shore');
  yield* go(c, 11, { tol: 4 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 15 * TILE - 1, 0, 200, 'the pit floor');
  yield* go(c, 16); // the gem
  // climb back out of the pit
  yield* go(c, 21);
  yield* hopTo(c, 21, 13);
  yield* hopTo(c, 21, 11);
  yield* hopTo(c, 21, 9);
  yield* go(c, 12);
  // second drop: when Fire is standing at the east end of the upper lake
  yield* until(c, () => c.has('fire-ready-high'), 0, 4000, 'Fire at the upper landing');
  yield* go(c, 11, { tol: 4 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 15 * TILE - 1, 0, 200, 'the pit floor');
  yield* go(c, 21);
  yield* hopTo(c, 21, 13);
  yield* hopTo(c, 21, 11);
  yield* hopTo(c, 21, 9);
  yield* go(c, 14);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 7);
  c.flag('fire-ready-low');
  yield* until(c, () => frozen(c, 'ice0'), 0, 3000, 'the lower lake to freeze');
  yield* run(c, 27.5); // across the lake, ahead of the thaw
  yield* go(c, 35);
  for (const row of [17, 15, 13, 11, 9]) yield* hopTo(c, 35, row);
  // wait for the lake to have thawed from the first drop, then ask for the second
  yield* until(c, () => !frozen(c, 'rime3'), 0, 2000, 'the upper lake to thaw');
  c.flag('fire-ready-high');
  yield* until(c, () => frozen(c, 'rime0'), 0, 3000, 'the upper lake to freeze');
  yield* go(c, 17);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Runs both lakes ahead of the thaw.',
      water: 'Drops through the freeze pad in the shaft, twice, on Fire\'s word.',
    },
  },
};
