// Lamplighter: one freeze pad, hung in a drop shaft, freezes two lakes of short pools whose thaw
// times step along the lake, so the ice goes out like a fuse and each lake can be crossed only in
// the direction it burns. Water walks the lakes as they are; Fire only crosses them on the fuse.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, run, leap, until, wait, interact } from '../../kit.mjs';

const frozen = (c, id) => c.ent(id).s.on === 1;

/** Climb onto a one-way ledge: jump from where you stand and steer to tile x, then wait to land on it. */
function* hopTo(c, x, row) {
  yield* leap(c, x);
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - row * TILE) < 2, 0, 120, `land on row ${row} at ${x}`);
}
function* climbStack(c, x, rows) { for (const row of rows) yield* hopTo(c, x, row); }
const pitFloor = (c) => c.me.grounded === 1 && c.bottom >= 15 * TILE - 1;

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // the long way round, on foot through both lakes: they are only water to her
  yield* go(c, 35);
  yield* climbStack(c, 35, [17, 15, 13, 11, 9]);
  // first drop: stand on the hatch over the shaft until Fire opens it
  yield* go(c, 11, { tol: 4 });
  c.flag('water-on-hatch');
  yield* until(c, () => pitFloor(c), 0, 3000, 'the pit floor');
  yield* go(c, 14); // the gem
  yield* go(c, 17);
  yield* climbStack(c, 17, [13, 11, 9]);
  // second drop: back on the hatch, until Fire opens it from the landing
  yield* go(c, 11, { tol: 4 });
  c.flag('water-on-hatch-2');
  yield* until(c, () => pitFloor(c), 0, 4000, 'the pit floor');
  yield* go(c, 17);
  yield* climbStack(c, 17, [13, 11, 9]);
  yield* go(c, 4);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => c.player('water').x > 9 * TILE, 0, 600, 'Water into the tunnel');
  yield* go(c, 2);
  yield* until(c, () => c.has('water-on-hatch'), 0, 4000, 'Water on the hatch');
  yield* interact(c); // the hatch opens, and the lake's mouth shuts
  yield* until(c, () => frozen(c, 'ice0'), 0, 300, 'the lower lake to freeze');
  yield* interact(c); // switch it back off: the mouth opens
  yield* run(c, 28.5); // across the lake, ahead of the thaw
  yield* go(c, 35);
  yield* climbStack(c, 35, [17, 15, 13, 11, 9]);
  yield* go(c, 38);
  // the upper lake froze on the first drop too, and has long since thawed: ask for a second
  yield* until(c, () => !frozen(c, 'rime5') && c.has('water-on-hatch-2'), 0, 4000, 'the upper lake thawed and Water on the hatch');
  yield* interact(c);
  yield* until(c, () => frozen(c, 'rime0'), 0, 300, 'the upper lake to freeze');
  yield* interact(c);
  yield* go(c, 8);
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
      fire: 'Runs both lakes on the ice, ahead of the thaw, each in the one direction it burns.',
      water: 'Walks both lakes as water to reach the shaft, and drops through the freeze pad twice, on Fire\'s word.',
    },
  },
};
